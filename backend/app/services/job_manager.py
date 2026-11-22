"""In-memory job manager (P05-01, P05-02 will add persistence)."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Dict, Optional

from app.schemas.generation import JobStatus, JobStatusResponse, QualityTier


class JobManager:
    def __init__(self) -> None:
        self._jobs: Dict[str, dict] = {}

    def create_job(self, prompt: str, quality: QualityTier) -> str:
        job_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        self._jobs[job_id] = {
            "job_id": job_id,
            "status": JobStatus.queued,
            "progress": 0,
            "stage_message": "Queued",
            "prompt": prompt,
            "quality": quality,
            "created_at": now,
            "started_at": None,
            "completed_at": None,
            "result": None,
            "error": None,
        }
        return job_id

    def get_job(self, job_id: str) -> Optional[dict]:
        return self._jobs.get(job_id)

    def update_status(
        self,
        job_id: str,
        status: JobStatus,
        progress: int,
        stage_message: str,
    ) -> None:
        job = self._jobs.get(job_id)
        if job is None:
            return
        job["status"] = status
        job["progress"] = max(0, min(100, progress))
        job["stage_message"] = stage_message
        if status == JobStatus.processing and job["started_at"] is None:
            job["started_at"] = datetime.now(timezone.utc)
        if status in (JobStatus.completed, JobStatus.failed):
            job["completed_at"] = datetime.now(timezone.utc)

    def set_result(self, job_id: str, result) -> None:
        job = self._jobs.get(job_id)
        if job is not None:
            job["result"] = result

    def set_error(self, job_id: str, code: str, message: str) -> None:
        job = self._jobs.get(job_id)
        if job is not None:
            job["error"] = {"code": code, "message": message}

    def to_response(self, job_id: str) -> Optional[JobStatusResponse]:
        job = self._jobs.get(job_id)
        if job is None:
            return None
        return JobStatusResponse(**job)


# Singleton for the app (will be replaced by DI in production)
job_manager = JobManager()
