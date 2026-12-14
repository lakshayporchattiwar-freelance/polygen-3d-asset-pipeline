"""File handling utilities (P08-03): UUID-based paths, temp dirs, size caps, cleanup."""
from __future__ import annotations

import logging
import os
import shutil
import tempfile
import uuid
from pathlib import Path
from typing import Optional

logger = logging.getLogger("polygen.files")

MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024  # 50 MB
MAX_TEMP_DIR_SIZE_BYTES = 200 * 1024 * 1024  # 200 MB per job

# Permanent asset storage (local filesystem fallback when Supabase not configured)
ASSETS_BASE_DIR = Path(__file__).parent.parent.parent / "assets"
ASSETS_BASE_DIR.mkdir(parents=True, exist_ok=True)


def job_temp_dir(job_id: str) -> Path:
    """Create and return a per-job temp directory with UUID-based path."""
    base = Path(tempfile.gettempdir()) / "polygen" / job_id
    base.mkdir(parents=True, exist_ok=True)
    return base


def safe_filename(job_id: str, suffix: str) -> str:
    """Generate a safe filename from job_id and suffix (no prompt text)."""
    return f"{job_id}{suffix}"


def check_file_size(path: Path, max_bytes: int = MAX_FILE_SIZE_BYTES) -> bool:
    """Check if a file is within size limits."""
    if not path.exists():
        return True
    return path.stat().st_size <= max_bytes


def cleanup_job_dir(job_id: str) -> None:
    """Remove a job's temp directory entirely."""
    base = Path(tempfile.gettempdir()) / "polygen" / job_id
    if base.exists():
        try:
            shutil.rmtree(base)
            logger.info("Cleaned up temp dir for job %s", job_id)
        except Exception as exc:
            logger.warning("Failed to clean up temp dir for job %s: %s", job_id, exc)


def cleanup_old_jobs(max_age_hours: int = 24) -> int:
    """Remove temp dirs older than max_age_hours. Returns count removed."""
    base = Path(tempfile.gettempdir()) / "polygen"
    if not base.exists():
        return 0
    import time

    now = time.time()
    cutoff = now - (max_age_hours * 3600)
    removed = 0
    for child in base.iterdir():
        if child.is_dir():
            try:
                if child.stat().st_mtime < cutoff:
                    shutil.rmtree(child)
                    removed += 1
            except Exception as exc:
                logger.warning("Failed to remove old job dir %s: %s", child, exc)
    return removed


def dir_size(path: Path) -> int:
    """Return total size of a directory in bytes."""
    total = 0
    if path.exists():
        for f in path.rglob("*"):
            if f.is_file():
                total += f.stat().st_size
    return total


def asset_storage_dir(job_id: str) -> Path:
    """Create and return a permanent asset storage directory for a job."""
    base = ASSETS_BASE_DIR / job_id
    base.mkdir(parents=True, exist_ok=True)
    return base


def store_asset(job_id: str, src_path: Path, filename: str = "model.glb") -> Path:
    """Copy a generated asset to permanent storage. Returns the destination path."""
    dst_dir = asset_storage_dir(job_id)
    dst_path = dst_dir / filename
    shutil.copy2(src_path, dst_path)
    logger.info("Stored asset for job %s at %s", job_id, dst_path)
    return dst_path


def get_asset_path(job_id: str, filename: str = "model.glb") -> Optional[Path]:
    """Get the path to a stored asset if it exists."""
    path = ASSETS_BASE_DIR / job_id / filename
    if path.exists():
        return path
    return None


def get_generated_asset_path(job_id: str, filename: str = "model.glb") -> Optional[Path]:
    """Alias for get_asset_path — returns path to a generated GLB asset."""
    return get_asset_path(job_id, filename)


def remove_asset(job_id: str) -> None:
    """Remove a job's permanent asset directory."""
    base = ASSETS_BASE_DIR / job_id
    if base.exists():
        try:
            shutil.rmtree(base)
            logger.info("Removed asset storage for job %s", job_id)
        except Exception as exc:
            logger.warning("Failed to remove asset storage for job %s: %s", job_id, exc)
