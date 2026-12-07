
"""Pipeline orchestrator for the PolyGen generation pipeline."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Callable, Optional

from app.adapters.base import ModelAdapter, RawMesh
from app.pipeline.errors import (
    MeshValidationError,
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

logger = logging.getLogger("polygen.orchestrator")

ProgressCallback = Callable[[int, str], None]


class PipelineOrchestrator:
    def __init__(
        self,
        adapter: ModelAdapter,
        progress_callback: Optional[ProgressCallback] = None,
    ) -> None:
        self.adapter = adapter
        self.progress_callback = progress_callback or (
            lambda progress, message: None
        )

    def _report(self, progress: int, message: str) -> None:
        try:
            self.progress_callback(progress, message)
        except Exception:
            logger.exception("Progress callback failed")

    def run(
        self,
        prompt: str,
        quality: str,
        job_id: Optional[str] = None,
        return_mesh: bool = False,
    ) -> Path | tuple[Path, RawMesh]:
        """Run the pipeline and export a GLB.

        Default behavior returns only the GLB path.
        Set return_mesh=True to also receive the final processed mesh.
        """
        jid = job_id or "unknown"
        out_dir = create_job_temp_dir(jid)

        self._report(0, "Validating prompt")

        try:
            clean_prompt, clean_quality = validate_prompt_stage(
                prompt,
                quality,
            )
        except Exception as exc:
            raise PromptValidationError(str(exc)) from exc

        self._report(5, "Prompt validated")
        self._report(5, "Generating geometry")

        try:
            raw_mesh = generate_stage(
                self.adapter,
                clean_prompt,
                clean_quality,
                out_dir,
            )
        except Exception as exc:
            raise StageError(f"Generation failed: {exc}") from exc

        self._report(40, "Geometry generated")
        self._report(40, "Validating mesh")

        try:
            raw_mesh = validate_mesh_stage(raw_mesh)
        except Exception as exc:
            raise MeshValidationError(str(exc)) from exc

        self._report(50, "Mesh validated")
        self._report(50, "Cleaning mesh")

        try:
            raw_mesh = clean_mesh_stage(raw_mesh)
        except Exception as exc:
            raise StageError(f"Mesh cleaning failed: {exc}") from exc

        self._report(60, "Mesh cleaned")
        self._report(60, "Applying texture")

        try:
            adapter_produces_texture = getattr(
                self.adapter,
                "produces_texture",
                False,
            )
            raw_mesh = texture_stage(
                raw_mesh,
                adapter_produces_texture,
            )
        except Exception as exc:
            raise StageError(f"Texture stage failed: {exc}") from exc

        self._report(65, "Texture applied")
        self._report(65, "Optimizing geometry")

        try:
            raw_mesh = decimate_stage(raw_mesh, clean_quality)
        except Exception as exc:
            raise StageError(f"Decimation failed: {exc}") from exc

        self._report(75, "Geometry optimized")
        self._report(75, "Exporting GLB")

        try:
            glb_path = export_glb_stage(raw_mesh, out_dir)
        except Exception as exc:
            raise StageError(f"Export failed: {exc}") from exc

        self._report(90, "GLB exported")

        if not glb_path.is_file():
            raise StageError(
                "GLB export did not produce an output file."
            )

        if glb_path.stat().st_size == 0:
            raise StageError("Exported GLB file is empty.")

        self._report(100, "Completed")

        if return_mesh:
            return glb_path, raw_mesh

        return glb_path

    def cleanup(self) -> None:
        """Release adapter resources."""
        try:
            self.adapter.unload()
        except Exception:
            logger.exception("Failed to unload model resources")
