"""AI provider tests (P10-04) — mocked HTTP, no real API calls."""
from unittest.mock import patch, MagicMock

import pytest

from app.services.ai_provider import AIProvider, RateLimiter


def test_rate_limiter_allows():
    rl = RateLimiter(max_requests=3, window=60.0)
    assert rl.allow() is True
    assert rl.allow() is True
    assert rl.allow() is True
    assert rl.allow() is False


def test_rate_limiter_wait_time():
    rl = RateLimiter(max_requests=1, window=60.0)
    rl.allow()
    wt = rl.wait_time()
    assert wt > 0


def test_gemini_success():
    provider = AIProvider()
    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = {
        "candidates": [{"content": {"parts": [{"text": "A detailed chair description"}]}}]
    }
    with patch.object(provider._http, "post", return_value=mock_resp):
        resp = provider._call_gemini("a chair", "")
    assert resp.success is True
    assert resp.provider == "gemini"
    assert "chair" in resp.text


def test_groq_success():
    provider = AIProvider()
    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = {
        "choices": [{"message": {"content": "A detailed chair description"}}]
    }
    with patch.object(provider._http, "post", return_value=mock_resp):
        resp = provider._call_groq("a chair", "")
    assert resp.success is True
    assert resp.provider == "groq"
    assert "chair" in resp.text


def test_gemini_failure_fallback_to_groq():
    provider = AIProvider()
    # Ensure API keys are set so providers are tried
    import app.core.config as cfg
    cfg.settings.gemini_api_key = "test-gemini-key"
    cfg.settings.groq_api_key = "test-groq-key"
    gemini_resp = MagicMock()
    gemini_resp.status_code = 500
    gemini_resp.text = "Internal error"
    groq_resp = MagicMock()
    groq_resp.status_code = 200
    groq_resp.json.return_value = {
        "choices": [{"message": {"content": "Groq response"}}]
    }
    with patch.object(provider._http, "post", side_effect=[gemini_resp, groq_resp]):
        resp = provider.generate("a chair")
    assert resp.success is True
    assert resp.provider == "groq"


def test_both_fail():
    provider = AIProvider()
    gemini_resp = MagicMock()
    gemini_resp.status_code = 500
    gemini_resp.text = "error"
    groq_resp = MagicMock()
    groq_resp.status_code = 500
    groq_resp.text = "error"
    with patch.object(provider._http, "post", side_effect=[gemini_resp, groq_resp]):
        resp = provider.generate("a chair")
    assert resp.success is False
    assert resp.provider == "none"


def test_rate_limit_blocks():
    provider = AIProvider()
    provider.gemini_limiter = RateLimiter(max_requests=0, window=60.0)
    provider.groq_limiter = RateLimiter(max_requests=0, window=60.0)
    resp = provider.generate("a chair")
    assert resp.success is False
    assert "unavailable" in resp.error.lower() or "rate" in resp.error.lower()


def test_prompt_enhancer():
    from app.services.prompt_enhancer import enhance_prompt
    with patch("app.services.prompt_enhancer.ai_provider") as mock_ai:
        mock_ai.generate.return_value = type("R", (), {
            "text": "enhanced description", "provider": "gemini",
            "model": "gemini-2.0-flash", "latency_ms": 100.0,
            "success": True, "error": None,
        })()
        resp = enhance_prompt("a chair")
        assert resp.success is True
        assert "enhanced" in resp.text
