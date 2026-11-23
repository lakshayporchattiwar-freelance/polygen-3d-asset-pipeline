"""Prompt validation and preprocessing (P05-01)."""
from __future__ import annotations

import re
import unicodedata

from app.pipeline.errors import PromptValidationError

_MIN_LEN = 10
_MAX_LEN = 500


def _strip_control_chars(text: str) -> str:
    """Remove control characters except common whitespace."""
    return "".join(
        ch for ch in text
        if ch in ("\n", "\t", " ") or not unicodedata.category(ch).startswith("C")
    )


def validate_prompt(raw: str) -> str:
    """Validate and normalize a prompt. Returns the cleaned prompt.

    Raises PromptValidationError on failure.
    """
    if not isinstance(raw, str):
        raise PromptValidationError("Prompt must be a string.")

    # Trim whitespace
    text = raw.strip()

    # Remove control characters
    text = _strip_control_chars(text)

    # Collapse multiple whitespace
    text = re.sub(r"\s+", " ", text).strip()

    if len(text) < _MIN_LEN:
        raise PromptValidationError(
            f"Prompt must be at least {_MIN_LEN} characters (got {len(text)})."
        )
    if len(text) > _MAX_LEN:
        raise PromptValidationError(
            f"Prompt must be at most {_MAX_LEN} characters (got {len(text)})."
        )
    if not text:
        raise PromptValidationError("Prompt cannot be empty.")

    return text


def validate_quality(quality: str) -> str:
    """Validate quality tier."""
    allowed = {"draft", "standard", "high"}
    q = (quality or "standard").strip().lower()
    if q not in allowed:
        raise PromptValidationError(
            f"Quality must be one of {sorted(allowed)}, got '{quality}'."
        )
    return q
