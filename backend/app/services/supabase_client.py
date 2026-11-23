"""Supabase client wrapper (P09-03)."""
from __future__ import annotations

import logging
from typing import Optional

from app.core.config import settings

logger = logging.getLogger("polygen.supabase")

_client = None


def get_supabase_client():
    """Get or create the Supabase client (service role)."""
    global _client
    if _client is not None:
        return _client

    if not settings.supabase_url or not settings.supabase_service_role_key:
        logger.warning("Supabase credentials not configured. Running in local-only mode.")
        return None

    try:
        from supabase import create_client

        _client = create_client(settings.supabase_url, settings.supabase_service_role_key)
        logger.info("Supabase client created.")
        return _client
    except Exception as exc:
        logger.error("Failed to create Supabase client: %s", exc)
        return None


def is_supabase_configured() -> bool:
    return bool(settings.supabase_url and settings.supabase_service_role_key)
