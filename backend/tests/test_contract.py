"""Endpoint compatibility and contract tests (P10-02)."""
import uuid

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root_response_shape():
    r = client.get("/")
    assert r.status_code == 200
    data = r.json()
    assert set(data.keys()) <= {"name", "version", "api_version", "docs"}
    assert data["name"] == "PolyGen API"
    assert data["version"] == "0.1.0"
    assert data["api_version"] == "v1"


def test_health_response_shape():
    r = client.get("/health")
    assert r.status_code == 200
    data = r.json()
    assert set(data.keys()) == {"status", "version", "database", "storage"}
    assert data["status"] in ("ok", "degraded")
    assert data["version"] == "0.1.0"


def test_create_generation_response_shape():
    r = client.post(
        "/api/v1/generations",
        json={"prompt": "A wooden chair for contract test", "quality": "standard"},
    )
    assert r.status_code == 202
    data = r.json()
    assert set(data.keys()) == {"job_id", "status", "message"}
    assert data["status"] == "queued"
    # job_id must be valid UUID
    uuid.UUID(data["job_id"])


def test_get_generation_response_shape():
    r = client.post(
        "/api/v1/generations",
        json={"prompt": "A wooden chair for contract test", "quality": "standard"},
    )
    job_id = r.json()["job_id"]
    r2 = client.get(f"/api/v1/generations/{job_id}")
    assert r2.status_code == 200
    data = r2.json()
    expected_keys = {
        "job_id", "status", "progress", "stage_message", "prompt", "quality",
        "created_at", "started_at", "completed_at", "result", "error",
    }
    assert set(data.keys()) == expected_keys
    assert data["result"] is None or isinstance(data["result"], dict)
    assert data["error"] is None or isinstance(data["error"], dict)


def test_error_envelope_shape():
    r = client.get("/api/v1/generations/not-a-uuid")
    assert r.status_code == 422
    data = r.json()
    assert "error" in data
    assert set(data["error"].keys()) == {"code", "message", "details", "request_id"}
    assert data["error"]["code"] == "VALIDATION_ERROR"


def test_404_error_envelope():
    import uuid
    fake = str(uuid.uuid4())
    r = client.get(f"/api/v1/generations/{fake}")
    assert r.status_code == 404
    data = r.json()
    assert data["error"]["code"] == "NOT_FOUND"


def test_cors_preflight_allowed_origin():
    r = client.options(
        "/api/v1/generations",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        },
    )
    assert r.status_code == 200
    assert r.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_cors_preflight_disallowed_origin():
    r = client.options(
        "/api/v1/generations",
        headers={
            "Origin": "http://evil.example.com",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        },
    )
    # Should not return the disallowed origin
    assert r.headers.get("access-control-allow-origin") != "http://evil.example.com"


def test_extra_field_rejected():
    r = client.post(
        "/api/v1/generations",
        json={"prompt": "A wooden chair for testing extra", "quality": "standard", "foo": "bar"},
    )
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "VALIDATION_ERROR"


def test_invalid_quality():
    r = client.post(
        "/api/v1/generations",
        json={"prompt": "A wooden chair for testing", "quality": "ultra"},
    )
    assert r.status_code == 422


def test_prompt_too_short():
    r = client.post(
        "/api/v1/generations",
        json={"prompt": "short", "quality": "standard"},
    )
    assert r.status_code == 422
    details = r.json()["error"]["details"]
    assert any("prompt" in d.get("field", "") for d in details)


def test_request_id_header_present():
    r = client.get("/health")
    assert "x-request-id" in r.headers
