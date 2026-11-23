"""Generation endpoints (P08-02)."""
from __future__ import annotations

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse

from app.core.security import get_current_user_id
from app.schemas.generation import (
    GenerationCreateRequest,
    GenerationCreateResponse,
    JobStatusResponse,
)
from app.services.generation_service import generation_service

router = APIRouter(prefix="/api/v1", tags=["generations"])


@router.post(
    "/generations",
    response_model=GenerationCreateResponse,
    status_code=status.HTTP_202_ACCEPTED,
    summary="Create a generation job",
)
async def create_generation(
    body: GenerationCreateRequest,
    user_id: str = Depends(get_current_user_id),
):
    return generation_service.create_generation(body.prompt, body.quality, user_id)


@router.get(
    "/generations/{job_id}",
    response_model=JobStatusResponse,
    summary="Get job status",
)
async def get_generation(
    job_id: uuid.UUID,
    user_id: str = Depends(get_current_user_id),
):
    return generation_service.get_generation(str(job_id), user_id)


@router.get(
    "/generations/{job_id}/download",
    summary="Download generated GLB",
)
async def download_generation(
    job_id: uuid.UUID,
    user_id: str = Depends(get_current_user_id),
):
    generation_service.get_download_path(str(job_id), user_id)
    # In production, return a signed URL redirect. For MVP, return placeholder.
    raise HTTPException(status_code=501, detail="Download not yet implemented.")
