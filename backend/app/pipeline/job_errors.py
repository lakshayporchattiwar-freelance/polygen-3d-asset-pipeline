"""Job-level error codes and typed exceptions (P08-03)."""
from __future__ import annotations

from enum import Enum
from typing import Optional


class JobErrorCode(str, Enum):
    MODEL_INFERENCE_FAILED = "MODEL_INFERENCE_FAILED"
    OUT_OF_MEMORY = "OUT_OF_MEMORY"
    TEXTURE_FAILED = "TEXTURE_FAILED"
    MESH_INVALID = "MESH_INVALID"
    EXPORT_FAILED = "EXPORT_FAILED"
    STORAGE_UPLOAD_FAILED = "STORAGE_UPLOAD_FAILED"
    TIMEOUT = "TIMEOUT"
    SERVER_RESTART = "SERVER_RESTART"
    VALIDATION_ERROR = "VALIDATION_ERROR"
    QUEUE_FULL = "QUEUE_FULL"
    INTERNAL_ERROR = "INTERNAL_ERROR"


class JobError(Exception):
    """Base exception for job failures."""

    def __init__(self, code: JobErrorCode, message: str) -> None:
        self.code = code
        self.message = message
        super().__init__(f"{code.value}: {message}")


def map_exception(exc: Exception) -> tuple[JobErrorCode, str]:
    """Map an arbitrary exception to a job error code and safe message."""
    msg = str(exc).lower()
    if "out of memory" in msg or "oom" in msg or "cuda" in msg and "memory" in msg:
        return JobErrorCode.OUT_OF_MEMORY, "The GPU ran out of memory. Try a lower quality setting."
    if "validation" in msg or "invalid prompt" in msg:
        return JobErrorCode.VALIDATION_ERROR, str(exc)
    if "mesh" in msg and ("invalid" in msg or "nan" in msg):
        return JobErrorCode.MESH_INVALID, str(exc)
    if "export" in msg or "glb" in msg:
        return JobErrorCode.EXPORT_FAILED, str(exc)
    if "texture" in msg or "uv" in msg:
        return JobErrorCode.TEXTURE_FAILED, str(exc)
    if "timeout" in msg:
        return JobErrorCode.TIMEOUT, "Generation timed out."
    return JobErrorCode.MODEL_INFERENCE_FAILED, str(exc)
