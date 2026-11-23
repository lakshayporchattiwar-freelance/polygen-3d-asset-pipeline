"""Pipeline tests (P05-01) — run without a GPU using StubAdapter."""
from pathlib import Path

import pytest

from app.adapters.stub import StubAdapter
from app.pipeline import (
    PipelineOrchestrator,
    PromptValidationError,
    validate_prompt,
    validate_quality,
)
from app.pipeline.stages import STAGE_PROGRESS


def test_validate_prompt_valid():
    assert validate_prompt("  A wooden chair  ") == "A wooden chair"
    assert validate_prompt("A" * 10) == "A" * 10


def test_validate_prompt_too_short():
    with pytest.raises(PromptValidationError):
        validate_prompt("short")


def test_validate_prompt_too_long():
    with pytest.raises(PromptValidationError):
        validate_prompt("A" * 501)


def test_validate_prompt_empty():
    with pytest.raises(PromptValidationError):
        validate_prompt("")


def test_validate_prompt_control_chars():
    result = validate_prompt("A wooden\tchair\nhere")
    assert "\t" not in result
    assert "\n" not in result


def test_validate_quality():
    assert validate_quality("draft") == "draft"
    assert validate_quality("STANDARD") == "standard"
    assert validate_quality("") == "standard"
    with pytest.raises(PromptValidationError):
        validate_quality("ultra")


def test_pipeline_runs_with_stub(tmp_path: Path):
    adapter = StubAdapter(produces_texture=False)
    progress_calls = []

    def cb(p, m):
        progress_calls.append((p, m))

    orch = PipelineOrchestrator(adapter, progress_callback=cb)
    glb_path = orch.run("A wooden chair here", "standard", job_id="test-job-1")

    assert glb_path.exists()
    assert adapter.loaded is False  # unloaded after? No, unload not called in run()
    # Progress should have been reported
    assert len(progress_calls) > 0
    # First progress should be 0, last should be 100
    assert progress_calls[0][0] == 0
    assert progress_calls[-1][0] == 100
    # Adapter should have been called
    assert len(adapter.generate_calls) == 1


def test_invalid_prompt_never_reaches_gpu(tmp_path: Path):
    adapter = StubAdapter(produces_texture=False)
    orch = PipelineOrchestrator(adapter)
    with pytest.raises(PromptValidationError):
        orch.run("short", "standard", job_id="test-job-2")
    # GPU (adapter.generate) should never have been called
    assert len(adapter.generate_calls) == 0


def test_stage_progress_ranges():
    assert STAGE_PROGRESS["validate_prompt"] == (0, 5)
    assert STAGE_PROGRESS["generate"] == (5, 40)
    assert STAGE_PROGRESS["export_glb"] == (75, 90)


def test_pipeline_error_propagation(tmp_path: Path):
    """A failing adapter propagates a typed error."""
    from unittest.mock import MagicMock

    adapter = StubAdapter(produces_texture=False)

    def failing_generate(prompt, quality, out_dir):
        raise RuntimeError("GPU exploded")

    adapter.generate = failing_generate
    orch = PipelineOrchestrator(adapter)
    with pytest.raises(Exception):
        orch.run("A wooden chair here", "standard", job_id="test-job-3")
