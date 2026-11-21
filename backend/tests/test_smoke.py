"""Smoke tests for PolyGen backend (P08-01)."""
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "PolyGen API"
    assert data["version"] == "0.1.0"
    assert data["api_version"] == "v1"
    assert "docs" in data


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["version"] == "0.1.0"
    assert data["database"] == "ok"
    assert data["storage"] == "ok"


def test_request_id_header():
    response = client.get("/health")
    assert "x-request-id" in response.headers


def test_not_found_envelope():
    response = client.get("/nonexistent-route-xyz")
    assert response.status_code == 404
    data = response.json()
    assert "error" in data
    assert data["error"]["code"] == "NOT_FOUND"
    assert "request_id" in data["error"]
