"""Pipeline stages (P05-01). Each stage is a function with typed I/O and a progress range."""
from __future__ import annotations

import logging
import os
import tempfile
import logging
from pathlib import Path
from typing import Callable, Optional

from app.adapters.base import ModelAdapter, RawMesh
from app.pipeline.errors import (
    MeshValidationError,
    PipelineError,
    StageError,
)
from app.pipeline.validator import validate_prompt, validate_quality

logger = logging.getLogger("polygen.pipeline.stages")

logger = logging.getLogger("polygen.pipeline")

# Progress ranges per stage (start, end) as percentages
STAGE_PROGRESS = {
    "validate_prompt": (0, 5),
    "generate": (5, 40),
    "validate_mesh": (40, 50),
    "clean_mesh": (50, 60),
    "texture": (60, 65),
    "decimate": (65, 75),
    "export_glb": (75, 90),
    "upload": (90, 95),
}


def _attach_vertex_colors(mesh, vertex_colors):
    """Attach valid RawMesh vertex colors to a Trimesh object."""
    import numpy as np
    import trimesh

    if vertex_colors is None:
        return mesh

    try:
        colors = np.asarray(vertex_colors)

        if (
            colors.ndim != 2
            or len(colors) != len(mesh.vertices)
            or colors.shape[1] not in (3, 4)
        ):
            logger.warning("Ignoring vertex colors with invalid dimensions.")
            return mesh

        # Handle normalized floating-point colors BEFORE adding alpha.
        if np.issubdtype(colors.dtype, np.floating):
            colors = np.nan_to_num(
                colors,
                nan=0.0,
                posinf=255.0,
                neginf=0.0,
            )

            if colors.size and colors.max() <= 1.0:
                colors = colors * 255.0

        # Convert RGB to RGBA.
        if colors.shape[1] == 3:
            alpha = np.full(
                (len(colors), 1),
                255,
                dtype=np.float64 if np.issubdtype(
                    colors.dtype, np.floating
                ) else np.uint8,
            )
            colors = np.hstack((colors, alpha))

        colors = np.clip(colors, 0, 255).astype(
            np.uint8,
            copy=True,
        )

        mesh.visual = trimesh.visual.ColorVisuals(
            mesh=mesh,
            vertex_colors=colors,
        )

    except Exception as exc:
        logger.warning("Could not attach vertex colors: %s", exc)

    return mesh



def _extract_vertex_colors(mesh):
    """Extract meaningful per-vertex RGBA colors from a Trimesh object."""
    import numpy as np
    import trimesh

    try:
        if not isinstance(mesh.visual, trimesh.visual.ColorVisuals):
            return None

        colors = np.asarray(mesh.visual.vertex_colors)

        if colors.ndim != 2 or len(colors) != len(mesh.vertices):
            return None

        if colors.shape[1] == 3:
            alpha = np.full((len(colors), 1), 255, dtype=np.uint8)
            colors = np.hstack((colors, alpha))

        colors = colors.astype(np.uint8, copy=True)

        default_gray = np.array([102, 102, 102, 255], dtype=np.uint8)

        if np.all(colors == default_gray):
            return None

        return colors.tolist()

    except Exception as exc:
        logger.warning("Could not extract vertex colors: %s", exc)
        return None



def validate_prompt_stage(prompt: str, quality: str) -> tuple[str, str]:
    """Validate and normalize prompt + quality. Returns (clean_prompt, quality)."""
    clean = validate_prompt(prompt)
    q = validate_quality(quality)
    return clean, q


def generate_stage(
    adapter: ModelAdapter,
    prompt: str,
    quality: str,
    out_dir: Path,
) -> RawMesh:
    """Run model inference via adapter."""
    try:
        return adapter.generate(prompt, quality, out_dir)
    except Exception as exc:
        from app.adapters.base import ModelError

        if isinstance(exc, ModelError):
            raise
        raise StageError(f"Generation stage failed: {exc}") from exc


def validate_mesh_stage(mesh: RawMesh) -> RawMesh:
    """Validate mesh geometry (NaN, degenerate faces, etc.)."""
    import math

    for v in mesh.vertices:
        if any(not isinstance(c, (int, float)) or math.isnan(c) or math.isinf(c) for c in v):
            raise MeshValidationError("Mesh contains NaN or Inf vertices.")
    if not mesh.vertices or not mesh.faces:
        raise MeshValidationError("Mesh is empty.")
    for f in mesh.faces:
        if len(set(f)) < 3:
            raise MeshValidationError("Mesh contains degenerate faces.")
    return mesh



def clean_mesh_stage(mesh: RawMesh) -> RawMesh:
    """Clean mesh while preserving valid vertex colors."""
    import trimesh

    from app.meshops.clean import clean_mesh

    tm = trimesh.Trimesh(
        vertices=mesh.vertices,
        faces=mesh.faces,
        process=False,
    )

    _attach_vertex_colors(tm, mesh.vertex_colors)

    cleaned, stats = clean_mesh(tm)
    vertex_colors = _extract_vertex_colors(cleaned)

    logger.info(
        "clean_mesh: %d->%d verts, %d->%d faces, removed %d degenerate, %d dup",
        stats.vertices_before,
        stats.vertices_after,
        stats.faces_before,
        stats.faces_after,
        stats.degenerate_faces_removed,
        stats.duplicate_faces_removed,
    )

    return RawMesh(
        vertices=cleaned.vertices.tolist(),
        faces=cleaned.faces.tolist(),
        vertex_colors=vertex_colors,
        has_texture=vertex_colors is not None,
        metadata={
            **mesh.metadata,
            "cleaned": True,
            "cleanup_stats": {
                "vertices_before": stats.vertices_before,
                "vertices_after": stats.vertices_after,
                "faces_before": stats.faces_before,
                "faces_after": stats.faces_after,
                "degenerate_removed": stats.degenerate_faces_removed,
                "duplicate_removed": stats.duplicate_faces_removed,
                "vertices_merged": stats.vertices_merged,
                "fragments_removed": stats.fragments_removed,
                "warning": stats.warning,
            },
        },
    )



def decimate_stage(mesh: RawMesh, quality: str) -> RawMesh:
    """QEM decimation while preserving vertex colors."""
    import trimesh

    from app.meshops.decimate import decimate_mesh

    tier = quality if quality in ("draft", "standard", "high") else "standard"

    tm = trimesh.Trimesh(
        vertices=mesh.vertices,
        faces=mesh.faces,
        process=False,
    )

    _attach_vertex_colors(tm, mesh.vertex_colors)

    decimated, stats = decimate_mesh(tm, tier=tier)
    vertex_colors = _extract_vertex_colors(decimated)

    return RawMesh(
        vertices=decimated.vertices.tolist(),
        faces=decimated.faces.tolist(),
        vertex_colors=vertex_colors,
        has_texture=vertex_colors is not None,
        metadata={
            **mesh.metadata,
            "decimated": True,
            "decimation_stats": {
                "faces_before": stats.faces_before,
                "faces_after": stats.faces_after,
                "target": stats.target_faces,
                "tier": stats.tier,
                "method": stats.method,
                "geometric_error": stats.geometric_error,
                "within_budget": stats.within_budget,
                "warning": stats.warning,
            },
        },
    )


def texture_stage(mesh: RawMesh, adapter_produces_texture: bool) -> RawMesh:
    """Apply the selected texture strategy and retain its output."""
    import trimesh

    from app.texture.texture_engine import (
        NativeTextureStrategy,
        ProjectionTextureStrategy,
    )

    tm = trimesh.Trimesh(
        vertices=mesh.vertices,
        faces=mesh.faces,
        process=False,
    )

    _attach_vertex_colors(tm, mesh.vertex_colors)

    strategy = (
        NativeTextureStrategy()
        if adapter_produces_texture
        else ProjectionTextureStrategy()
    )

    result = strategy.apply(tm, mesh)
    vertex_colors = _extract_vertex_colors(result.mesh)

    return RawMesh(
        vertices=result.mesh.vertices.tolist(),
        faces=result.mesh.faces.tolist(),
        vertex_colors=vertex_colors,
        has_texture=bool(result.has_texture),
        metadata={
            **mesh.metadata,
            "texture": {
                "strategy": result.texture_type,
                "has_uv": result.has_uv,
                "has_pbr": result.has_pbr,
                "notes": result.notes,
            },
        },
    )


def export_glb_stage(mesh: RawMesh, out_dir: Path) -> Path:
    """Export mesh with its vertex colors to GLB."""
    import trimesh

    from app.meshops.export_glb import export_glb

    tm = trimesh.Trimesh(
        vertices=mesh.vertices,
        faces=mesh.faces,
        process=False,
    )

    _attach_vertex_colors(tm, mesh.vertex_colors)

    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    glb_path = out_dir / "result.glb"
    result = export_glb(tm, glb_path)

    if not result.validation_passed:
        logger.warning("GLB validation issues: %s", result.validation_errors)

    return result.glb_path



def create_job_temp_dir(job_id: str) -> Path:
    """Create a per-job temp directory."""
    base = Path(tempfile.gettempdir()) / "polygen" / job_id
    base.mkdir(parents=True, exist_ok=True)
    return base
