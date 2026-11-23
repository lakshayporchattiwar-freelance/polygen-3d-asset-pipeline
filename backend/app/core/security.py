"""Security / auth helpers (P08-02, P11-02)."""
from __future__ import annotations

import logging
from typing import Optional

from fastapi import Depends, HTTPException, Request

from app.core.config import settings

logger = logging.getLogger("polygen.security")


def get_current_user_id(request: Request) -> str:
    """Derive user_id from auth.

    Dev mode (AUTH_MODE=disabled): returns dev_user_id.
    Production: verifies Supabase JWT and returns the user's UUID.
    """
    if settings.auth_mode.lower() == "disabled":
        return settings.dev_user_id

    auth = request.headers.get("authorization", "")
    if not auth.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token.")
    token = auth.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Missing token.")

    # Verify Supabase JWT
    client = None
    try:
        from app.services.supabase_client import get_supabase_client

        client = get_supabase_client()
    except Exception:
        pass

    if client is None:
        raise HTTPException(status_code=503, detail="Auth service unavailable.")

    try:
        user_response = client.auth.get_user(token)
        if user_response and user_response.user:
            return str(user_response.user.id)
    except Exception as exc:
        logger.warning("JWT verification failed: %s", exc)

    raise HTTPException(status_code=401, detail="Invalid or expired token.")


def verify_ownership(job_user_id: str, current_user_id: str) -> bool:
    """Check if the current user owns the resource."""
    if settings.auth_mode.lower() == "disabled":
        return True  # Dev mode: all access allowed
    return job_user_id == current_user_id
