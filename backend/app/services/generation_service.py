
"""Generation service layer (P08-02, P08-03)."""
from __future__ import annotations

import uuid

from fastapi import HTTPException

from app.core.config import settings
from app.schemas.generation import (
    GenerationCreateResponse,
    JobStatus,
    JobStatusResponse,
    QualityTier,
)
from app.services.job_manager import job_manager
from app.services.file_handler import get_generated_asset_path

MAX_QUEUE_SIZE = 10
MAX_ACTIVE_PER_USER = 1


class GenerationService:
    def __init__(self) -> None:
        self._active_jobs: dict[str, int] = {}

    def create_generation(
        self, prompt: str, quality: QualityTier, user_id: str
    ) -> GenerationCreateResponse:
        if self._active_jobs.get(user_id, 0) >= MAX_ACTIVE_PER_USER:
            raise HTTPException(
                status_code=429,
                detail="Queue full: active job limit reached.",
            )

        queued = sum(
            1 for j in job_manager._jobs.values()
            if j.get("status") == JobStatus.queued
        )
        if queued >= MAX_QUEUE_SIZE:
            raise HTTPException(status_code=429, detail="Queue full.")

        job_id = job_manager.create_job(prompt, quality)
        self._active_jobs[user_id] = self._active_jobs.get(user_id, 0) + 1

        from app.services.worker import enqueue_job
        enqueue_job(job_id)

        return GenerationCreateResponse(
            job_id=uuid.UUID(job_id),
            status=JobStatus.queued,
            message="Generation job created successfully",
        )

    def get_generation(self, job_id: str, user_id: str) -> JobStatusResponse:
        job = job_manager.get_job(job_id)
        if job is None:
            raise HTTPException(status_code=404, detail="Job not found.")

        if settings.auth_mode.lower() != "disabled":
            # Ownership validation needs persistent user IDs.
            pass

        return job_manager.to_response(job_id)

    def get_download_path(self, job_id: str, user_id: str) -> str:
        job = job_manager.get_job(job_id)

        if job is None:
            raise HTTPException(status_code=404, detail="Job not found.")

        if job.get("status") != JobStatus.completed:
            raise HTTPException(status_code=409, detail="Asset not ready.")

        asset_path = get_generated_asset_path(job_id)

        if not asset_path.is_file():
            raise HTTPException(
                status_code=404,
                detail="Generated asset file not found.",
            )

        return str(asset_path)

    def release_user_slot(self, user_id: str) -> None:
        self._active_jobs[user_id] = max(
            0, self._active_jobs.get(user_id, 0) - 1
        )


generation_service = GenerationService()
