
"""Background worker for PolyGen generation jobs."""

from __future__ import annotations

import logging
import queue
import threading
import uuid
from typing import Optional

from app.adapters import create_adapter
from app.core.config import settings
from app.core.logging import job_id_var
from app.pipeline import PipelineOrchestrator
from app.schemas.generation import (
    GenerationResult,
    JobStatus,
    QualityTier,
)
from app.services.file_handler import (
    cleanup_job_dir,
    job_temp_dir,
    persist_generated_asset,
)
from app.services.job_manager import job_manager

logger = logging.getLogger("polygen.worker")

# Single-worker queue.
_job_queue: queue.Queue = queue.Queue()
_worker_thread: Optional[threading.Thread] = None
_worker_running = False


def enqueue_job(job_id: str) -> None:
    """Add a generation job to the worker queue."""
    _job_queue.put(job_id)
    logger.info("Job %s enqueued", job_id)


def _process_job(job_id: str) -> None:
    """Process one generation job from start to finish."""
    token = job_id_var.set(job_id)
    orch = None

    try:
        job = job_manager.get_job(job_id)

        if job is None:
            logger.error("Job %s not found", job_id)
            return

        prompt = job["prompt"]
        quality = job["quality"]

        if isinstance(quality, str):
            quality = QualityTier(quality)

        logger.info(
            "Processing job %s (quality=%s)",
            job_id,
            quality.value,
        )

        # Persist job information to Supabase when configured.
        try:
            from app.services.supabase_repo import insert_job

            insert_job(
                job_id,
                "dev-user",
                prompt,
                quality.value,
                settings.model_name,
            )
        except Exception:
            logger.debug(
                "Supabase job insertion skipped",
                exc_info=True,
            )

        job_manager.update_status(
            job_id,
            JobStatus.processing,
            5,
            "Generating geometry",
        )

        try:
            from app.services.supabase_repo import update_job_status

            update_job_status(job_id, "processing", 5)
        except Exception:
            logger.debug(
                "Supabase status update skipped",
                exc_info=True,
            )

        # Create temporary generation directory.
        job_temp_dir(job_id)

        # Initialize adapter and orchestrator.
        adapter = create_adapter(settings.model_name)

        orch = PipelineOrchestrator(
            adapter,
            progress_callback=lambda progress, message: (
                job_manager.update_status(
                    job_id,
                    (
                        JobStatus.processing
                        if progress < 60
                        else JobStatus.optimizing
                    ),
                    progress,
                    message,
                )
            ),
        )

        # Request both the exported GLB and the processed mesh.
        glb_path, raw_mesh = orch.run(
            prompt,
            quality.value,
            job_id=job_id,
            return_mesh=True,
        )

        # Persist the GLB before deleting temporary files.
        permanent_path = persist_generated_asset(
            glb_path,
            job_id,
        )

        # Calculate actual output metadata.
        result = GenerationResult(
            asset_id=uuid.uuid4(),
            file_format="glb",
            file_size_bytes=permanent_path.stat().st_size,
            polygon_count=raw_mesh.face_count,
            vertex_count=raw_mesh.vertex_count,
            has_texture=raw_mesh.has_texture,
            viewer_url=(
                f"/api/v1/generations/{job_id}/download"
            ),
            download_url=(
                f"/api/v1/generations/{job_id}/download"
            ),
        )

        # Save result and mark job completed.
        job_manager.set_result(job_id, result)

        job_manager.update_status(
            job_id,
            JobStatus.completed,
            100,
            "Done",
        )

        logger.info(
            "Job %s completed successfully. "
            "Vertices=%d, faces=%d, file_size=%d bytes",
            job_id,
            result.vertex_count,
            result.polygon_count,
            result.file_size_bytes,
        )

        # Best-effort Supabase metadata persistence.
        try:
            from app.services.supabase_repo import (
                insert_asset,
                insert_asset_file,
                update_job_status,
            )

            update_job_status(job_id, "completed", 100)

            insert_asset(
                str(result.asset_id),
                "dev-user",
                job_id,
                "generated-asset",
                "glb",
                result.file_size_bytes,
                result.polygon_count,
                result.vertex_count,
                result.has_texture,
            )

            insert_asset_file(
                str(result.asset_id),
                "dev-user",
                "generated-assets",
                f"dev-user/{job_id}/model.glb",
                "model_glb",
                "model/gltf-binary",
                result.file_size_bytes,
            )

        except Exception:
            logger.debug(
                "Supabase asset metadata persistence skipped",
                exc_info=True,
            )

    except Exception as exc:
        from app.pipeline.job_errors import map_exception

        code, message = map_exception(exc)

        job_manager.set_error(
            job_id,
            code.value,
            message,
        )

        job = job_manager.get_job(job_id)
        progress = job.get("progress", 0) if job else 0

        job_manager.update_status(
            job_id,
            JobStatus.failed,
            progress,
            "Failed",
        )

        logger.exception(
            "Generation job %s failed: %s",
            job_id,
            message,
        )

        try:
            from app.services.supabase_repo import (
                set_job_error,
                update_job_status,
            )

            set_job_error(job_id, code.value, message)
            update_job_status(job_id, "failed", progress)

        except Exception:
            logger.debug(
                "Supabase error persistence skipped",
                exc_info=True,
            )

    finally:
        # Release model resources.
        if orch is not None:
            try:
                orch.cleanup()
            except Exception:
                logger.exception(
                    "Model cleanup failed for job %s",
                    job_id,
                )

        # Remove temporary files only.
        # Permanent generated assets remain untouched.
        try:
            cleanup_job_dir(job_id)
        except Exception:
            logger.exception(
                "Temporary directory cleanup failed for job %s",
                job_id,
            )

        # Release the development user's active job slot.
        try:
            from app.services.generation_service import generation_service

            generation_service.release_user_slot("dev-user")

        except Exception:
            logger.exception(
                "Failed to release user slot for job %s",
                job_id,
            )

        job_id_var.reset(token)


def _worker_loop() -> None:
    """Continuously process queued generation jobs."""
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

        except Exception:
            logger.exception("Unexpected worker error")

        finally:
            _job_queue.task_done()

    logger.info("Worker stopped")


def start_worker() -> None:
    """Start the background worker thread."""
    global _worker_thread, _worker_running

    if _worker_thread is not None and _worker_thread.is_alive():
        return

    _worker_running = True

    _worker_thread = threading.Thread(
        target=_worker_loop,
        daemon=True,
        name="polygen-worker",
    )

    _worker_thread.start()


def stop_worker() -> None:
    """Stop the background worker thread."""
    global _worker_running

    _worker_running = False

    if _worker_thread is not None:
        _worker_thread.join(timeout=5.0)
