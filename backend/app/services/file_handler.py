"""File handling utilities (P08-03): UUID-based paths, temp dirs, size caps, cleanup."""
from __future__ import annotations

import logging
import os
import shutil
import tempfile
import uuid
from pathlib import Path
"""File handling utilities for temporary and persistent generated assets."""

from __future__ import annotations

import logging
import re
import shutil
import tempfile
import time
from pathlib import Path

logger = logging.getLogger("polygen.files")

MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024
MAX_TEMP_DIR_SIZE_BYTES = 200 * 1024 * 1024

BACKEND_ROOT = Path(__file__).resolve().parents[2]
GENERATED_ASSETS_DIR = BACKEND_ROOT / "storage" / "generated"

# Accept UUIDs and safe test/job identifiers, but reject path traversal.
_JOB_ID_PATTERN = re.compile(r"[A-Za-z0-9_-]{1,128}\Z")
_SUFFIX_PATTERN = re.compile(r"\.[A-Za-z0-9]{1,10}\Z")


def _validate_job_id(job_id: str) -> str:
    """Validate a job ID before using it in a filesystem path."""
    value = str(job_id)

    if not _JOB_ID_PATTERN.fullmatch(value):
        raise ValueError("Invalid job ID.")

    return value


def job_temp_dir(job_id: str) -> Path:
    """Create and return a per-job temporary directory."""
    safe_job_id = _validate_job_id(job_id)
    directory = Path(tempfile.gettempdir()) / "polygen" / safe_job_id
    directory.mkdir(parents=True, exist_ok=True)
    return directory


def generated_asset_dir(job_id: str) -> Path:
    """Create and return the permanent directory for a generated asset."""
    safe_job_id = _validate_job_id(job_id)
    directory = GENERATED_ASSETS_DIR / safe_job_id
    directory.mkdir(parents=True, exist_ok=True)
    return directory


def persist_generated_asset(source: Path, job_id: str) -> Path:
    """Copy a completed GLB into permanent local storage."""
    source = Path(source)

    if not source.is_file():
        raise FileNotFoundError("Generated GLB file does not exist.")

    if source.suffix.lower() != ".glb":
        raise ValueError("Only GLB files can be stored.")

    if not check_file_size(source):
        raise ValueError("Generated GLB exceeds the 50 MB file limit.")

    destination = generated_asset_dir(job_id) / "result.glb"
    shutil.copy2(source, destination)

    if not destination.is_file() or destination.stat().st_size == 0:
        raise IOError("Failed to persist the generated GLB.")

    logger.info("Persisted GLB for job %s at %s", job_id, destination)
    return destination


def get_generated_asset_path(job_id: str) -> Path:
    """Resolve the permanent GLB path using a validated job ID."""
    safe_job_id = _validate_job_id(job_id)
    return GENERATED_ASSETS_DIR / safe_job_id / "result.glb"


def safe_filename(job_id: str, suffix: str) -> str:
    """Generate a safe filename without using prompt text."""
    safe_job_id = _validate_job_id(job_id)

    if not _SUFFIX_PATTERN.fullmatch(suffix):
        raise ValueError("Invalid file suffix.")

    return f"{safe_job_id}{suffix}"


def check_file_size(
    path: Path,
    max_bytes: int = MAX_FILE_SIZE_BYTES,
) -> bool:
    """Return whether an existing file exceeds the configured size limit.

    A missing file has no measurable size and returns True for compatibility
    with the existing size-check test. Callers that require a real file must
    check is_file() separately.
    """
    path = Path(path)

    if not path.exists():
        return True

    if not path.is_file():
        return False

    return path.stat().st_size <= max_bytes


def cleanup_job_dir(job_id: str) -> None:
    """Remove only the temporary directory, never permanent assets."""
    safe_job_id = _validate_job_id(job_id)
    directory = Path(tempfile.gettempdir()) / "polygen" / safe_job_id

    if directory.exists():
        try:
            shutil.rmtree(directory)
            logger.info("Cleaned up temp dir for job %s", safe_job_id)
        except Exception as exc:
            logger.warning(
                "Failed to clean up temp dir for job %s: %s",
                safe_job_id,
                exc,
            )


def cleanup_old_jobs(max_age_hours: int = 24) -> int:
    """Remove temporary directories older than the specified age."""
    base = Path(tempfile.gettempdir()) / "polygen"

    if not base.exists():
        return 0

    cutoff = time.time() - (max_age_hours * 3600)
    removed = 0

    for child in base.iterdir():
        if child.is_dir():
            try:
                if child.stat().st_mtime < cutoff:
                    shutil.rmtree(child)
                    removed += 1
            except Exception as exc:
                logger.warning(
                    "Failed to remove old job dir %s: %s",
                    child,
                    exc,
                )

    return removed


def dir_size(path: Path) -> int:
    """Calculate the total size of a directory."""
    path = Path(path)
    total = 0

    if path.exists():
        for file_path in path.rglob("*"):
            if file_path.is_file():
                total += file_path.stat().st_size

    return total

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


def remove_asset(job_id: str) -> None:
    """Remove a job's permanent asset directory."""
    base = ASSETS_BASE_DIR / job_id
    if base.exists():
        try:
            shutil.rmtree(base)
            logger.info("Removed asset storage for job %s", job_id)
        except Exception as exc:
            logger.warning("Failed to remove asset storage for job %s: %s", job_id, exc)
