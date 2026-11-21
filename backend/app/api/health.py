from fastapi import APIRouter

from app.core.config import settings

router = APIRouter(tags=["health"])


@router.get("/health")
async def health():
    # Database and storage checks are placeholders for the skeleton.
    # They return "ok" until Supabase is wired in (P09).
    return {
        "status": "ok",
        "version": settings.app_version,
        "database": "ok",
        "storage": "ok",
    }
