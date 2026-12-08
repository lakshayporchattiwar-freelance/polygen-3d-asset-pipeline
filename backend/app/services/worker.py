"""Background worker for generation jobs (P08-03)."""
from __future__ import annotations

import logging
import queue
import threading
import time
from typing import Optional

from app.adapters import create_adapter
from app.core.config import settings
from app.core.logging import job_id_var
from app.pipeline import PipelineOrchestrator
from app.pipeline.job_errors import JobError, JobErrorCode, map_exception
from app.schemas.generation import JobStatus, QualityTier
from app.services.file_handler import cleanup_job_dir, job_temp_dir, store_asset
from app.services.job_manager import job_manager

logger = logging.getLogger("polygen.worker")

# Single-worker queue (one GPU slot)
_job_queue: queue.Queue = queue.Queue()
_worker_thread: Optional[threading.Thread] = None
_worker_running = False


def enqueue_job(job_id: str) -> None:
    """Enqueue a job for processing."""
    _job_queue.put(job_id)
    logger.info("Job %s enqueued", job_id)


def _process_job(job_id: str) -> None:
    """Process a single job end-to-end."""
    token = job_id_var.set(job_id)
    try:
        job = job_manager.get_job(job_id)
        if job is None:
            logger.error("Job %s not found", job_id)
            return

        prompt = job["prompt"]
        quality = job["quality"]
        if isinstance(quality, str):
            quality = QualityTier(quality)

        logger.info("Processing job %s (quality=%s)", job_id, quality.value)

        # Persist to Supabase (best-effort)
        try:
            from app.services.supabase_repo import insert_job
            insert_job(job_id, "dev-user", prompt, quality.value, settings.model_name)
        except Exception:
            pass

        job_manager.update_status(job_id, JobStatus.processing, 5, "Generating geometry")
        try:
            from app.services.supabase_repo import update_job_status
            update_job_status(job_id, "processing", 5)
        except Exception:
            pass

        out_dir = job_temp_dir(job_id)

        try:
            adapter = create_adapter(settings.model_name)
            orch = PipelineOrchestrator(
                adapter,
                progress_callback=lambda p, m: job_manager.update_status(
                    job_id,
                    JobStatus.processing if p < 60 else JobStatus.optimizing,
                    p,
                    m,
                ),
            )
            glb_path = orch.run(prompt, quality.value, job_id=job_id)

            # Store asset permanently for download
            try:
                store_asset(job_id, glb_path)
            except Exception as exc:
                logger.warning("Failed to store asset for job %s: %s", job_id, exc)

            # Build result
            from app.schemas.generation import GenerationResult
            import uuid as _uuid

            result = GenerationResult(
                asset_id=_uuid.uuid4(),
                file_format="glb",
                file_size_bytes=glb_path.stat().st_size if glb_path.exists() else 0,
                polygon_count=0,
                vertex_count=0,
                has_texture=False,
                viewer_url=f"/api/v1/generations/{job_id}/download",
                download_url=f"/api/v1/generations/{job_id}/download",
            )
            job_manager.set_result(job_id, result)
            job_manager.update_status(job_id, JobStatus.completed, 100, "Done")
            logger.info("Job %s completed", job_id)

            # Persist to Supabase (best-effort)
            try:
                from app.services.supabase_repo import (
                    insert_asset,
                    insert_asset_file,
                    insert_metrics,
                    update_job_status,
                )
                update_job_status(job_id, "completed", 100)
                insert_asset(
                    str(result.asset_id), "dev-user", job_id, "generated-asset",
                    "glb", result.file_size_bytes, result.polygon_count,
                    result.vertex_count, result.has_texture,
                )
                insert_asset_file(
                    str(result.asset_id), "dev-user", "generated-assets",
                    f"dev-user/{job_id}/model.glb", "model_glb",
                    "model/gltf-binary", result.file_size_bytes,
                )
            except Exception:
                pass

        except Exception as exc:
            code, message = _map_exception(exc)
            job_manager.set_error(job_id, code.value, message)
            job_manager.update_status(job_id, JobStatus.failed, job.get("progress", 0), "Failed")
            logger.error("Job %s failed: %s - %s", job_id, code.value, message)

            try:
                from app.services.supabase_repo import set_job_error, update_job_status
                set_job_error(job_id, code.value, message)
                update_job_status(job_id, "failed", job.get("progress", 0))
            except Exception:
                pass

        finally:
            # Cleanup model resources
            try:
                orch.cleanup()
            except Exception:
                pass
            # Clean up temp files
            cleanup_job_dir(job_id)
            # Release user slot
            try:
                from app.services.generation_service import generation_service
                # Find user_id from job (simplified: use dev user)
                generation_service.release_user_slot("dev-user")
            except Exception:
                pass

    except Exception as exc:
        logger.exception("Unexpected error processing job %s", job_id)
        job_manager.set_error(job_id, JobErrorCode.INTERNAL_ERROR.value, "Internal error")
        job_manager.update_status(job_id, JobStatus.failed, 0, "Failed")
    finally:
        job_id_var.reset(token)


def _map_exception(exc: Exception):
    from app.adapters.base import ModelOutOfMemoryError
    from app.pipeline.errors import MeshValidationError, PromptValidationError

    if isinstance(exc, ModelOutOfMemoryError):
        return JobErrorCode.OUT_OF_MEMORY, "The GPU ran out of memory. Try a lower quality setting."
    if isinstance(exc, PromptValidationError):
        return JobErrorCode.VALIDATION_ERROR, str(exc)
    if isinstance(exc, MeshValidationError):
        return JobErrorCode.MESH_INVALID, str(exc)
    from app.pipeline.job_errors import map_exception as _map

    return _map(exc)


def _worker_loop() -> None:
    global _worker_running
    _worker_running = True
    logger.info("Worker started")
    while _worker_running:
        try:
            job_id = _job_queue.get(timeout=1.0)
        except queue.Empty:
            continue
        try:
            _process_job(job_id)
        except Exception as exc:
            logger.exception("Worker error processing %s: %s", job_id, exc)
        finally:
            _job_queue.task_done()
    logger.info("Worker stopped")


def start_worker() -> None:
    global _worker_thread, _worker_running
    if _worker_thread is not None and _worker_thread.is_alive():
        return
    _worker_thread = threading.Thread(target=_worker_loop, daemon=True, name="polygen-worker")
    _worker_thread.start()


def stop_worker() -> None:
    global _worker_running
    _worker_running = False
    if _worker_thread is not None:
        _worker_thread.join(timeout=5.0)
