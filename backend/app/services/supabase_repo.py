"""Supabase repository for generation jobs and assets (P09-03)."""
from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Optional
from uuid import UUID

from app.services.supabase_client import get_supabase_client, is_supabase_configured

logger = logging.getLogger("polygen.supabase_repo")


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def insert_job(job_id: str, user_id: str, prompt: str, quality: str, selected_model: str = "shap-e") -> bool:
    """Insert a new generation job row."""
    client = get_supabase_client()
    if client is None:
        return False
    try:
        client.table("generation_jobs").insert({
            "id": job_id,
            "user_id": user_id,
            "prompt": prompt,
            "quality": quality,
            "status": "queued",
            "progress": 0,
            "selected_model": selected_model,
        }).execute()
        return True
    except Exception as exc:
        logger.error("Failed to insert job %s: %s", job_id, exc)
        return False


def update_job_status(job_id: str, status: str, progress: int, stage_message: str = None) -> bool:
    """Update job status and progress."""
    client = get_supabase_client()
    if client is None:
        return False
    try:
        data = {"status": status, "progress": progress, "updated_at": _now()}
        if stage_message:
            data["error_message"] = None if status != "failed" else stage_message
        if status == "processing":
            data["started_at"] = _now()
        if status in ("completed", "failed"):
            data["completed_at"] = _now()
        client.table("generation_jobs").update(data).eq("id", job_id).execute()
        return True
    except Exception as exc:
        logger.error("Failed to update job %s: %s", job_id, exc)
        return False


def set_job_error(job_id: str, error_code: str, error_message: str) -> bool:
    """Set job error fields."""
    client = get_supabase_client()
    if client is None:
        return False
    try:
        client.table("generation_jobs").update({
            "error_code": error_code,
            "error_message": error_message,
            "updated_at": _now(),
        }).eq("id", job_id).execute()
        return True
    except Exception as exc:
        logger.error("Failed to set error for job %s: %s", job_id, exc)
        return False


def insert_asset(
    asset_id: str,
    user_id: str,
    job_id: str,
    asset_name: str,
    file_format: str,
    file_size: int,
    polygon_count: int,
    vertex_count: int,
    has_texture: bool,
) -> bool:
    """Insert a generated asset row."""
    client = get_supabase_client()
    if client is None:
        return False
    try:
        client.table("generated_assets").insert({
            "id": asset_id,
            "user_id": user_id,
            "generation_job_id": job_id,
            "asset_name": asset_name,
            "file_format": file_format,
            "file_size": file_size,
            "polygon_count": polygon_count,
            "vertex_count": vertex_count,
            "has_texture": has_texture,
        }).execute()
        return True
    except Exception as exc:
        logger.error("Failed to insert asset %s: %s", asset_id, exc)
        return False


def insert_asset_file(
    asset_id: str,
    user_id: str,
    storage_bucket: str,
    storage_path: str,
    file_type: str,
    content_type: str,
    file_size: int,
    checksum: Optional[str] = None,
) -> bool:
    """Insert an asset file row."""
    client = get_supabase_client()
    if client is None:
        return False
    try:
        client.table("asset_files").insert({
            "asset_id": asset_id,
            "user_id": user_id,
            "storage_bucket": storage_bucket,
            "storage_path": storage_path,
            "file_type": file_type,
            "content_type": content_type,
            "file_size": file_size,
            "checksum_sha256": checksum,
        }).execute()
        return True
    except Exception as exc:
        logger.error("Failed to insert asset file: %s", exc)
        return False


def insert_metrics(
    job_id: str,
    model_name: str,
    gpu_name: str,
    inference_ms: int,
    total_ms: int,
    peak_vram_mb: int,
    raw_polygon_count: int,
    final_polygon_count: int,
) -> bool:
    """Insert generation metrics row."""
    client = get_supabase_client()
    if client is None:
        return False
    try:
        client.table("generation_metrics").insert({
            "generation_job_id": job_id,
            "model_name": model_name,
            "gpu_name": gpu_name,
            "inference_ms": inference_ms,
            "total_ms": total_ms,
            "peak_vram_mb": peak_vram_mb,
            "raw_polygon_count": raw_polygon_count,
            "final_polygon_count": final_polygon_count,
        }).execute()
        return True
    except Exception as exc:
        logger.error("Failed to insert metrics for job %s: %s", job_id, exc)
        return False


def get_job(job_id: str) -> Optional[dict]:
    """Fetch a job row from Supabase."""
    client = get_supabase_client()
    if client is None:
        return None
    try:
        r = client.table("generation_jobs").select("*").eq("id", job_id).execute()
        if r.data:
            return r.data[0]
        return None
    except Exception as exc:
        logger.error("Failed to fetch job %s: %s", job_id, exc)
        return None
