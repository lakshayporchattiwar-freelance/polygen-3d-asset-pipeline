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
