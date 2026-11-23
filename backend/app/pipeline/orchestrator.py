"""Pipeline orchestrator (P05-01)."""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Callable, Optional

from app.adapters.base import ModelAdapter
from app.pipeline.errors import (
    MeshValidationError,
    PipelineError,
    PromptValidationError,
    StageError,
)
from app.pipeline.stages import (
    clean_mesh_stage,
    create_job_temp_dir,
    decimate_stage,
    export_glb_stage,
    generate_stage,
    texture_stage,
    validate_mesh_stage,
    validate_prompt_stage,
)
from app.pipeline.validator import validate_prompt, validate_quality

logger = logging.getLogger("polygen.orchestrator")

# Type alias for progress callback
ProgressCallback = Callable[[int, str], None]


class PipelineOrchestrator:
    def __init__(
        self,
        adapter: ModelAdapter,
        progress_callback: Optional[ProgressCallback] = None,
    ) -> None:
        self.adapter = adapter
        self.progress_callback = progress_callback or (lambda p, m: None)

    def _report(self, progress: int, message: str) -> None:
        try:
            self.progress_callback(progress, message)
        except Exception:
            pass

    def run(self, prompt: str, quality: str, job_id: Optional[str] = None) -> Path:
        """Run the full pipeline. Returns path to the output GLB.

        Raises PipelineError (or subclass) on failure.
        """
        jid = job_id or "unknown"
        out_dir = create_job_temp_dir(jid)

        # Stage 1: validate prompt
        self._report(0, "Validating prompt")
        try:
            clean_prompt, clean_quality = validate_prompt_stage(prompt, quality)
        except Exception as exc:
            raise PromptValidationError(str(exc)) from exc
        self._report(5, "Prompt validated")

        # Stage 2: generate (adapter)
        self._report(5, "Generating geometry")
        try:
            raw_mesh = generate_stage(self.adapter, clean_prompt, clean_quality, out_dir)
        except Exception as exc:
            raise StageError(f"Generation failed: {exc}") from exc
        self._report(40, "Geometry generated")

        # Stage 3: validate mesh
        self._report(40, "Validating mesh")
        try:
            raw_mesh = validate_mesh_stage(raw_mesh)
        except Exception as exc:
            raise MeshValidationError(str(exc)) from exc
        self._report(50, "Mesh validated")

        # Stage 4: clean mesh
        self._report(50, "Cleaning mesh")
        try:
            raw_mesh = clean_mesh_stage(raw_mesh)
        except Exception as exc:
            raise StageError(f"Mesh cleaning failed: {exc}") from exc
        self._report(60, "Mesh cleaned")

        # Stage 4b: texture
        self._report(60, "Applying texture")
        try:
            adapter_produces_texture = getattr(self.adapter, "produces_texture", False)
            raw_mesh = texture_stage(raw_mesh, adapter_produces_texture)
        except Exception as exc:
            raise StageError(f"Texture stage failed: {exc}") from exc
        self._report(65, "Texture applied")

        # Stage 5: decimate
        self._report(60, "Optimizing geometry")
        try:
            raw_mesh = decimate_stage(raw_mesh, clean_quality)
        except Exception as exc:
            raise StageError(f"Decimation failed: {exc}") from exc
        self._report(75, "Geometry optimized")

        # Stage 6: export GLB
        self._report(75, "Exporting GLB")
        try:
            glb_path = export_glb_stage(raw_mesh, out_dir)
        except Exception as exc:
            raise StageError(f"Export failed: {exc}") from exc
        self._report(90, "Exported")

        self._report(100, "Completed")
        return glb_path

    def cleanup(self) -> None:
        """Unload model resources."""
        try:
            self.adapter.unload()
        except Exception:
            pass
