"""Prompt enhancer using AI providers (P10-04)."""
from __future__ import annotations

import logging

from app.services.ai_provider import AIResponse, ai_provider

logger = logging.getLogger("polygen.prompt_enhancer")

ENHANCE_SYSTEM_PROMPT = (
    "You are a 3D asset description expert. Given a short text prompt, "
    "expand it into a detailed, vivid description suitable for 3D model generation. "
    "Include shape, material, color, style, and proportions. "
    "Keep it under 100 words. Return only the enhanced description, no extra text."
)


def enhance_prompt(prompt: str) -> AIResponse:
    """Enhance a user prompt using AI providers (Gemini → Groq fallback)."""
    return ai_provider.generate(prompt, system_prompt=ENHANCE_SYSTEM_PROMPT)


def generate_asset_name(prompt: str) -> AIResponse:
    """Generate a clean asset name from a prompt."""
    system = (
        "Generate a short, lowercase, hyphenated asset name (max 4 words) "
        "from the given description. Return only the name, no extra text."
    )
    return ai_provider.generate(prompt, system_prompt=system)
