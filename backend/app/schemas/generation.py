"""Pydantic schemas for generation (P05-01, P08-02)."""
from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class QualityTier(str, Enum):
    draft = "draft"
    standard = "standard"
    high = "high"


class JobStatus(str, Enum):
    queued = "queued"
    processing = "processing"
    optimizing = "optimizing"
    completed = "completed"
    failed = "failed"


class GenerationCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    prompt: str = Field(..., min_length=10, max_length=500)
    quality: QualityTier = QualityTier.standard

    @field_validator("prompt")
    @classmethod
    def _trim(cls, v: str) -> str:
        return v.strip()


class GenerationCreateResponse(BaseModel):
    job_id: UUID
    status: JobStatus
    message: str


class GenerationResult(BaseModel):
    asset_id: UUID
    file_format: str
    file_size_bytes: int
    polygon_count: int
    vertex_count: int
    has_texture: bool
    viewer_url: Optional[str] = None
    viewer_url_expires_at: Optional[datetime] = None
    download_url: Optional[str] = None


class JobError(BaseModel):
    code: str
    message: str


class JobStatusResponse(BaseModel):
    job_id: UUID
    status: JobStatus
    progress: int = 0
    stage_message: Optional[str] = None
    prompt: str
    quality: QualityTier
    created_at: datetime
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    result: Optional[GenerationResult] = None
    error: Optional[JobError] = None
