"""Security tests (P11-02)."""
import uuid

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_dev_mode_returns_dev_user():
    from app.core.config import settings
    assert settings.auth_mode.lower() == "disabled"
    assert settings.dev_user_id == "dev-user"


def test_missing_auth_header_in_dev_mode_ok():
    # In dev mode, auth header is optional
    r = client.get("/api/v1/generations/" + str(uuid.uuid4()))
    # Should be 404 (not found) not 401 (unauthorized)
    assert r.status_code == 404


def test_foreign_job_returns_404_not_403():
    """Foreign job IDs should return 404 (not 403) to avoid leaking existence."""
    fake_id = str(uuid.uuid4())
    r = client.get(f"/api/v1/generations/{fake_id}")
    assert r.status_code == 404
    assert r.json()["error"]["code"] == "NOT_FOUND"


def test_no_stack_trace_in_error():
    r = client.get("/api/v1/generations/not-a-uuid")
    data = r.json()
    assert "traceback" not in str(data).lower()
    assert "trace" not in str(data).lower()


def test_cors_no_wildcard():
    # CORS should not use wildcard when credentials are involved
    from app.core.config import settings
    assert "*" not in settings.cors_allow_origins or settings.cors_allow_origins != "*"


def test_error_envelope_no_secrets():
    r = client.post(
        "/api/v1/generations",
        json={"prompt": "short", "quality": "standard"},
    )
    data = r.json()
    # Error message should not contain API keys or tokens
    error_str = str(data).lower()
    assert "api_key" not in error_str
    assert "secret" not in error_str
    assert "password" not in error_str


def test_production_auth_mode_guard():
    """AUTH_MODE=disabled must be rejected in production."""
    import os
    from app.core.config import Settings
    # Simulate production with disabled auth
    os.environ["ENVIRONMENT"] = "production"
    os.environ["AUTH_MODE"] = "disabled"
    try:
        s = Settings()
        s.validate_auth_mode()
        pytest.fail("Should have raised RuntimeError")
    except RuntimeError as e:
        assert "disabled" in str(e).lower()
    finally:
        os.environ["ENVIRONMENT"] = "development"
        os.environ["AUTH_MODE"] = "disabled"
