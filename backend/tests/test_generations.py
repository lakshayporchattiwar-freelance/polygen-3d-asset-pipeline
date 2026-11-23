"""Generation endpoint tests (P08-02)."""
import uuid

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_create_generation_valid():
    response = client.post(
        "/api/v1/generations",
        json={"prompt": "A wooden chair for testing", "quality": "standard"},
    )
    assert response.status_code == 202
    data = response.json()
    assert "job_id" in data
    assert data["status"] == "queued"
    assert "message" in data


def test_create_generation_invalid_prompt_short():
    response = client.post(
        "/api/v1/generations",
        json={"prompt": "short", "quality": "standard"},
    )
    assert response.status_code == 422
    data = response.json()
    assert "error" in data
    assert data["error"]["code"] == "VALIDATION_ERROR"


def test_create_generation_invalid_quality():
    response = client.post(
        "/api/v1/generations",
        json={"prompt": "A wooden chair for testing", "quality": "ultra"},
    )
    assert response.status_code == 422


def test_create_generation_missing_prompt():
    response = client.post(
        "/api/v1/generations",
        json={"quality": "standard"},
    )
    assert response.status_code == 422


def test_create_generation_extra_field():
    response = client.post(
        "/api/v1/generations",
        json={"prompt": "A wooden chair for testing", "quality": "standard", "extra": "bad"},
    )
    assert response.status_code == 422


def test_get_generation_not_found():
    fake_id = str(uuid.uuid4())
    response = client.get(f"/api/v1/generations/{fake_id}")
    assert response.status_code == 404


def test_get_generation_invalid_uuid():
    response = client.get("/api/v1/generations/not-a-uuid")
    assert response.status_code == 422


def test_download_not_ready():
    # Create a job first
    create_resp = client.post(
        "/api/v1/generations",
        json={"prompt": "A wooden chair for testing", "quality": "standard"},
    )
    job_id = create_resp.json()["job_id"]
    response = client.get(f"/api/v1/generations/{job_id}/download")
    # Should be 409 (not ready) or 501 (not implemented)
    assert response.status_code in (409, 501)
