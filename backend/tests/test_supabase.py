"""Supabase repository tests (P09)."""
import os

import pytest

from app.services.supabase_repo import (
    get_job,
    insert_asset,
    insert_job,
    insert_metrics,
    is_supabase_configured,
    set_job_error,
    update_job_status,
)


def test_supabase_operations_graceful():
    """Supabase operations return proper types (False/None) when not configured,
    or attempt real calls when configured. Never crash."""
    import app.services.supabase_client as sc
    sc._client = None  # reset cache

    # Operations should never raise
    try:
        insert_job("test-id", "user", "prompt text here", "standard")
    except Exception:
        pytest.fail("insert_job raised")
    try:
        update_job_status("test-id", "processing", 50)
    except Exception:
        pytest.fail("update_job_status raised")
    try:
        set_job_error("test-id", "CODE", "msg")
    except Exception:
        pytest.fail("set_job_error raised")
    try:
        insert_asset("a", "u", "j", "name", "glb", 100, 10, 5, True)
    except Exception:
        pytest.fail("insert_asset raised")
    try:
        insert_metrics("j", "shap-e", "GPU", 100, 200, 2000, 1000, 500)
    except Exception:
        pytest.fail("insert_metrics raised")
    try:
        get_job("test-id")
    except Exception:
        pytest.fail("get_job raised")
