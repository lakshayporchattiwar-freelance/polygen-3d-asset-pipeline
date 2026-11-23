"""Test fixtures (P08-03)."""
import pytest

from app.services.generation_service import generation_service
from app.services.job_manager import job_manager


@pytest.fixture(autouse=True)
def reset_state():
    """Reset job manager and generation service state between tests."""
    job_manager._jobs.clear()
    generation_service._active_jobs.clear()
    yield
    job_manager._jobs.clear()
    generation_service._active_jobs.clear()
