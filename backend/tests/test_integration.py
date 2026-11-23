"""Integration test: full backend path (P10-03)."""
import time
import uuid

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_full_generation_flow():
    with TestClient(app) as client:
        r = client.post(
            "/api/v1/generations",
            json={"prompt": "A wooden chair for integration test", "quality": "draft"},
        )
        assert r.status_code == 202
        job_id = r.json()["job_id"]

        terminal = {"completed", "failed"}
        for _ in range(60):
            r = client.get(f"/api/v1/generations/{job_id}")
            assert r.status_code == 200
            data = r.json()
            if data["status"] in terminal:
                break
            time.sleep(0.5)
        else:
            pytest.fail("Job did not reach terminal state")

        assert data["status"] == "completed", f"Job failed: {data.get('error')}"
        assert data["progress"] == 100
        assert data["result"] is not None

        result = data["result"]
        assert result["file_format"] == "glb"
        assert result["file_size_bytes"] > 0


def test_invalid_prompt_rejected():
    r = client.post(
        "/api/v1/generations",
        json={"prompt": "short", "quality": "standard"},
    )
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "VALIDATION_ERROR"


def test_foreign_job_returns_404():
    fake_id = str(uuid.uuid4())
    r = client.get(f"/api/v1/generations/{fake_id}")
    assert r.status_code == 404


def test_error_envelope_consistent():
    r = client.get("/api/v1/generations/not-a-uuid")
    assert r.status_code == 422
    data = r.json()
    assert "error" in data
    assert "code" in data["error"]
    assert "message" in data["error"]
    assert "request_id" in data["error"]
