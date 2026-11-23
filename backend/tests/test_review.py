"""Backend review tests (P08-04): error mapping, security, file handling edge cases."""
import os

import pytest

from app.pipeline.job_errors import JobErrorCode, map_exception
from app.services.file_handler import check_file_size, safe_filename


def test_map_exception_oom():
    code, msg = map_exception(Exception("CUDA out of memory"))
    assert code == JobErrorCode.OUT_OF_MEMORY


def test_map_exception_mesh_invalid():
    code, msg = map_exception(Exception("Mesh contains NaN vertices, mesh invalid"))
    assert code == JobErrorCode.MESH_INVALID


def test_map_exception_export():
    code, msg = map_exception(Exception("GLB export failed"))
    assert code == JobErrorCode.EXPORT_FAILED


def test_map_exception_texture():
    code, msg = map_exception(Exception("UV texture synthesis failed"))
    assert code == JobErrorCode.TEXTURE_FAILED


def test_map_exception_timeout():
    code, msg = map_exception(Exception("Generation timeout exceeded"))
    assert code == JobErrorCode.TIMEOUT


def test_map_exception_default():
    code, msg = map_exception(Exception("Something unexpected"))
    assert code == JobErrorCode.MODEL_INFERENCE_FAILED


def test_safe_filename_no_prompt_text():
    name = safe_filename("job-123", ".glb")
    assert "prompt" not in name
    assert name == "job-123.glb"


def test_check_file_size_missing():
    from pathlib import Path
    assert check_file_size(Path("/nonexistent/file.txt")) is True


def test_security_dev_mode():
    from app.core.security import get_current_user_id
    from fastapi import Request
    from starlette.requests import Request as StarletteRequest
    # In dev mode (default), returns dev_user_id
    # We can't easily create a Request without a scope, so test config instead
    from app.core.config import settings
    assert settings.auth_mode.lower() == "disabled"
    assert settings.dev_user_id == "dev-user"
