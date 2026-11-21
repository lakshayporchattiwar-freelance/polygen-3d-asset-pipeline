from fastapi import APIRouter

from app.core.config import settings

router = APIRouter(tags=["root"])


@router.get("/")
async def root():
    payload = {
        "name": settings.app_name,
        "version": settings.app_version,
        "api_version": settings.api_version,
    }
    if settings.environment.lower() in ("development", "dev"):
        payload["docs"] = "/docs"
    return payload
