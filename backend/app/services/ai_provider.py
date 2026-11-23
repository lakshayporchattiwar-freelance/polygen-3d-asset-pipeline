"""AI provider service: Gemini + Groq with rate limiting and fallback (P10-04)."""
from __future__ import annotations

import logging
import time
from dataclasses import dataclass, field
from typing import Optional

import httpx

from app.core.config import settings

logger = logging.getLogger("polygen.ai_provider")

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

# Rate limiting: max requests per minute per provider
RATE_LIMIT_RPM = 10
RATE_LIMIT_WINDOW = 60.0  # seconds


@dataclass
class RateLimiter:
    """Simple sliding-window rate limiter."""
    max_requests: int = RATE_LIMIT_RPM
    window: float = RATE_LIMIT_WINDOW
    timestamps: list = field(default_factory=list)

    def allow(self) -> bool:
        now = time.monotonic()
        self.timestamps = [t for t in self.timestamps if now - t < self.window]
        if len(self.timestamps) < self.max_requests:
            self.timestamps.append(now)
            return True
        return False

    def wait_time(self) -> float:
        now = time.monotonic()
        self.timestamps = [t for t in self.timestamps if now - t < self.window]
        if len(self.timestamps) < self.max_requests:
            return 0.0
        oldest = min(self.timestamps)
        return max(0.0, self.window - (now - oldest))


@dataclass
class AIResponse:
    text: str
    provider: str
    model: str
    latency_ms: float
    success: bool
    error: Optional[str] = None


class AIProvider:
    """Orchestrates Gemini and Groq with rate limiting and fallback."""

    def __init__(self) -> None:
        self.gemini_limiter = RateLimiter()
        self.groq_limiter = RateLimiter()
        self._http = httpx.Client(timeout=30.0)

    def generate(self, prompt: str, system_prompt: str = "") -> AIResponse:
        """Generate text, trying Gemini first, falling back to Groq."""
        # Try Gemini first
        if settings.gemini_api_key and self.gemini_limiter.allow():
            resp = self._call_gemini(prompt, system_prompt)
            if resp.success:
                return resp
            logger.warning("Gemini failed: %s. Falling back to Groq.", resp.error)

        # Fallback to Groq
        if settings.groq_api_key and self.groq_limiter.allow():
            resp = self._call_groq(prompt, system_prompt)
            if resp.success:
                return resp
            logger.warning("Groq failed: %s.", resp.error)

        # Both failed or rate-limited
        return AIResponse(
            text="",
            provider="none",
            model="none",
            latency_ms=0.0,
            success=False,
            error="All AI providers unavailable or rate-limited.",
        )

    def _call_gemini(self, prompt: str, system_prompt: str) -> AIResponse:
        t0 = time.monotonic()
        try:
            body = {
                "contents": [{"parts": [{"text": prompt}]}],
            }
            if system_prompt:
                body["systemInstruction"] = {"parts": [{"text": system_prompt}]}
            url = f"{GEMINI_URL}?key={settings.gemini_api_key}"
            r = self._http.post(url, json=body)
            latency = (time.monotonic() - t0) * 1000
            if r.status_code == 200:
                data = r.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                return AIResponse(
                    text=text.strip(),
                    provider="gemini",
                    model="gemini-2.0-flash",
                    latency_ms=round(latency, 1),
                    success=True,
                )
            return AIResponse(
                text="",
                provider="gemini",
                model="gemini-2.0-flash",
                latency_ms=round(latency, 1),
                success=False,
                error=f"HTTP {r.status_code}: {r.text[:200]}",
            )
        except Exception as exc:
            latency = (time.monotonic() - t0) * 1000
            return AIResponse(
                text="",
                provider="gemini",
                model="gemini-2.0-flash",
                latency_ms=round(latency, 1),
                success=False,
                error=str(exc),
            )

    def _call_groq(self, prompt: str, system_prompt: str) -> AIResponse:
        t0 = time.monotonic()
        try:
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})
            body = {
                "model": "llama-3.3-70b-versatile",
                "messages": messages,
                "temperature": 0.7,
                "max_tokens": 512,
            }
            headers = {
                "Authorization": f"Bearer {settings.groq_api_key}",
                "Content-Type": "application/json",
            }
            r = self._http.post(GROQ_URL, json=body, headers=headers)
            latency = (time.monotonic() - t0) * 1000
            if r.status_code == 200:
                data = r.json()
                text = data["choices"][0]["message"]["content"]
                return AIResponse(
                    text=text.strip(),
                    provider="groq",
                    model="llama-3.3-70b-versatile",
                    latency_ms=round(latency, 1),
                    success=True,
                )
            return AIResponse(
                text="",
                provider="groq",
                model="llama-3.3-70b-versatile",
                latency_ms=round(latency, 1),
                success=False,
                error=f"HTTP {r.status_code}: {r.text[:200]}",
            )
        except Exception as exc:
            latency = (time.monotonic() - t0) * 1000
            return AIResponse(
                text="",
                provider="groq",
                model="llama-3.3-70b-versatile",
                latency_ms=round(latency, 1),
                success=False,
                error=str(exc),
            )

    def close(self) -> None:
        self._http.close()


# Singleton
ai_provider = AIProvider()
