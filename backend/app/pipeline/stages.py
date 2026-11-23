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
    """Clean mesh (remove duplicates, fix normals) using meshops.clean."""
    import trimesh

    from app.meshops.clean import clean_mesh

    # Convert RawMesh to trimesh
    tm = trimesh.Trimesh(vertices=mesh.vertices, faces=mesh.faces, process=False)
    if mesh.vertex_colors:
        try:
            import numpy as np

            tm.visual.vertex_colors = np.array(mesh.vertex_colors, dtype=np.uint8) if False else None
        except Exception:
            pass

    cleaned, stats = clean_mesh(tm)
    logger.info(
        "clean_mesh: %d->%d verts, %d->%d faces, removed %d degenerate, %d dup",
        stats.vertices_before,
        stats.vertices_after,
        stats.faces_before,
        stats.faces_after,
        stats.degenerate_faces_removed,
        stats.duplicate_faces_removed,
    )

    vertex_colors = mesh.vertex_colors
    if vertex_colors and len(vertex_colors) != len(cleaned.vertices):
        vertex_colors = None  # topology changed, colors no longer valid

    return RawMesh(
        vertices=cleaned.vertices.tolist(),
        faces=cleaned.faces.tolist(),
        vertex_colors=vertex_colors,
        has_texture=mesh.has_texture and vertex_colors is not None,
        metadata={**mesh.metadata, "cleaned": True, "cleanup_stats": {
            "vertices_before": stats.vertices_before,
            "vertices_after": stats.vertices_after,
            "faces_before": stats.faces_before,
            "faces_after": stats.faces_after,
            "degenerate_removed": stats.degenerate_faces_removed,
            "duplicate_removed": stats.duplicate_faces_removed,
            "vertices_merged": stats.vertices_merged,
            "fragments_removed": stats.fragments_removed,
            "warning": stats.warning,
        }},
    )


def decimate_stage(mesh: RawMesh, quality: str) -> RawMesh:
    """QEM decimation to tier budget."""
    import trimesh

    from app.meshops.decimate import decimate_mesh, TIER_BUDGETS

    tier_map = {"draft": "draft", "standard": "standard", "high": "high"}
    tier = tier_map.get(quality, "standard")

    tm = trimesh.Trimesh(vertices=mesh.vertices, faces=mesh.faces, process=False)
    # Preserve vertex colors
    if mesh.vertex_colors:
        try:
            import numpy as np

            tm.visual.vertex_colors = np.array(mesh.vertex_colors)
        except Exception:
            pass

    decimated, stats = decimate_mesh(tm, tier=tier)

    # Map vertex colors if topology changed (best effort)
    vertex_colors = mesh.vertex_colors
    if vertex_colors and len(vertex_colors) != len(decimated.vertices):
        vertex_colors = None

    return RawMesh(
        vertices=decimated.vertices.tolist(),
        faces=decimated.faces.tolist(),
        vertex_colors=vertex_colors,
        has_texture=mesh.has_texture and vertex_colors is not None,
        metadata={**mesh.metadata, "decimated": True, "decimation_stats": {
            "faces_before": stats.faces_before,
            "faces_after": stats.faces_after,
            "target": stats.target_faces,
            "tier": stats.tier,
            "method": stats.method,
            "geometric_error": stats.geometric_error,
            "within_budget": stats.within_budget,
            "warning": stats.warning,
        }},
    )


def texture_stage(mesh: RawMesh, adapter_produces_texture: bool) -> RawMesh:
    """Apply texture strategy based on adapter capability."""
    import trimesh

    from app.texture.texture_engine import NativeTextureStrategy, ProjectionTextureStrategy

    tm = trimesh.Trimesh(vertices=mesh.vertices, faces=mesh.faces, process=False)
    if mesh.vertex_colors:
        try:
            import numpy as np

            tm.visual = trimesh.visual.ColorVisuals(
                mesh=tm, vertex_colors=np.array(mesh.vertex_colors)
            )
        except Exception:
            pass

    if adapter_produces_texture:
        strategy = NativeTextureStrategy()
    else:
        strategy = ProjectionTextureStrategy()

    result = strategy.apply(tm, mesh)

    vertex_colors = mesh.vertex_colors
    if result.texture_type == "vertex_color":
        if hasattr(result.mesh.visual, "vertex_colors") and result.mesh.visual.vertex_colors is not None:
            vc = result.mesh.visual.vertex_colors
            if hasattr(vc, "tolist"):
                vertex_colors = vc.tolist() if hasattr(vc, "tolist") else vertex_colors
    elif result.texture_type == "uv_atlas":
        vertex_colors = None  # UV-based, not vertex colors

    return RawMesh(
        vertices=result.mesh.vertices.tolist(),
        faces=result.mesh.faces.tolist(),
        vertex_colors=vertex_colors,
        has_texture=result.has_texture,
        metadata={**mesh.metadata, "texture": {
            "strategy": result.texture_type,
            "has_uv": result.has_uv,
            "has_pbr": result.has_pbr,
            "notes": result.notes,
        }},
    )
def export_glb_stage(mesh: RawMesh, out_dir: Path) -> Path:
    """Export mesh to GLB using meshops.export_glb."""
    import numpy as np
    import trimesh

    from app.meshops.export_glb import export_glb

    tm = trimesh.Trimesh(vertices=mesh.vertices, faces=mesh.faces, process=False)
    if mesh.vertex_colors:
        try:
            tm.visual = trimesh.visual.ColorVisuals(
                mesh=tm, vertex_colors=np.array(mesh.vertex_colors)
            )
        except Exception:
            pass

    out_dir = Path(out_dir)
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
