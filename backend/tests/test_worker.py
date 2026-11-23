"""Worker and file handling tests (P08-03)."""
import os
import tempfile

import pytest

from app.adapters.stub import StubAdapter
from app.services.file_handler import (
    cleanup_job_dir,
    job_temp_dir,
    safe_filename,
    check_file_size,
    dir_size,
)
from app.services.job_manager import job_manager, JobManager
from app.services.worker import enqueue_job, _process_job


def test_job_temp_dir_created():
    d = job_temp_dir("test-job-123")
    assert d.exists()
    assert "test-job-123" in str(d)
    cleanup_job_dir("test-job-123")


def test_safe_filename():
    assert safe_filename("abc-123", ".glb") == "abc-123.glb"
    assert "prompt" not in safe_filename("abc-123", ".glb")


def test_check_file_size(tmp_path):
    f = tmp_path / "small.txt"
    f.write_text("hello")
    assert check_file_size(f) is True


def test_dir_size(tmp_path):
    (tmp_path / "a.txt").write_text("hello")
    assert dir_size(tmp_path) >= 5


def test_cleanup_job_dir():
    d = job_temp_dir("cleanup-test")
    (d / "file.txt").write_text("data")
    assert d.exists()
    cleanup_job_dir("cleanup-test")
    assert not d.exists()


def test_process_job_success():
    """Worker processes a job successfully with stub adapter."""
    import app.core.config as cfg
    original = cfg.settings.model_name
    cfg.settings.model_name = "stub"

    try:
        job_id = job_manager.create_job("A wooden chair for testing", __import__("app.schemas.generation", fromlist=["QualityTier"]).QualityTier.standard)
        _process_job(job_id)
        job = job_manager.get_job(job_id)
        assert job is not None
        assert job["status"].value == "completed"
        assert job["progress"] == 100
    finally:
        cfg.settings.model_name = original
        # cleanup
        from app.services.file_handler import cleanup_job_dir
        cleanup_job_dir(job_id)


def test_process_job_invalid_prompt():
    """Worker handles invalid prompt gracefully."""
    import app.core.config as cfg
    original = cfg.settings.model_name
    cfg.settings.model_name = "stub"

    try:
        job_id = job_manager.create_job("short", __import__("app.schemas.generation", fromlist=["QualityTier"]).QualityTier.standard)
        _process_job(job_id)
        job = job_manager.get_job(job_id)
        assert job is not None
        assert job["status"].value == "failed"
        assert job["error"] is not None
    finally:
        cfg.settings.model_name = original
        from app.services.file_handler import cleanup_job_dir
        cleanup_job_dir(job_id)


def test_enqueue_job():
    """Enqueue doesn't crash."""
    enqueue_job("fake-job-id")
    # Just verify no exception
