"""QEM decimation module (P07-03)."""
from __future__ import annotations

import logging
import math
from dataclasses import dataclass, field
from typing import List, Optional

import numpy as np
import trimesh

from app.meshops.validate import inspect_mesh

logger = logging.getLogger("polygen.meshops.decimate")

# Tier budgets (triangle counts)
TIER_BUDGETS = {
    "draft": 5000,
    "standard": 10000,
    "high": 30000,
}

DEFAULT_TOLERANCE = 0.05  # 5% over budget allowed
DEFAULT_FLOOR = 100  # minimum faces to avoid over-collapse


@dataclass
class DecimationStats:
    faces_before: int = 0
    faces_after: int = 0
    vertices_before: int = 0
    vertices_after: int = 0
    target_faces: int = 0
    tier: str = ""
    method: str = "trimesh_qem"
    geometric_error: float = 0.0  # mean point-to-surface distance
    within_budget: bool = False
    has_nan: bool = False
    has_texture_preserved: bool = False
    warning: Optional[str] = None


def _geometric_error(original: trimesh.Trimesh, decimated: trimesh.Trimesh) -> float:
    """Compute mean point-to-surface distance (sampled)."""
    try:
        # Sample points on original surface
        points, _ = trimesh.sample.sample_surface(original, min(1000, len(original.vertices)))
        # Distance from each point to decimated mesh
        closest, distances, _ = trimesh.proximity.closest_point(decimated, points)
        return float(np.mean(distances))
    except Exception as exc:
        logger.warning("Geometric error computation failed: %s", exc)
        return -1.0


def decimate_mesh(
    mesh: trimesh.Trimesh,
    target_faces: Optional[int] = None,
    tier: str = "standard",
    tolerance: float = DEFAULT_TOLERANCE,
    floor: int = DEFAULT_FLOOR,
    method: str = "trimesh",
) -> tuple[trimesh.Trimesh, DecimationStats]:
    """Decimate a mesh to a target triangle count using QEM.

    Returns (decimated_mesh, stats). Does not mutate input.
    """
    stats = DecimationStats()
    stats.faces_before = len(mesh.faces)
    stats.vertices_before = len(mesh.vertices)
    stats.tier = tier

    # Determine target
    if target_faces is None:
        target_faces = TIER_BUDGETS.get(tier, TIER_BUDGETS["standard"])
    stats.target_faces = target_faces

    # If already under budget, return as-is
    if len(mesh.faces) <= target_faces:
        stats.faces_after = len(mesh.faces)
        stats.vertices_after = len(mesh.vertices)
        stats.within_budget = True
        stats.geometric_error = 0.0
        stats.has_texture_preserved = mesh.visual is not None and hasattr(mesh.visual, "uv") and mesh.visual.uv is not None
        return mesh.copy(), stats

    # Apply floor
    actual_target = max(floor, target_faces)

    # Work on copy
    m = mesh.copy()

    try:
        if method == "trimesh":
            stats.method = "trimesh_qem"
            m = m.simplify_quadric_decimation(face_count=actual_target)
        elif method == "open3d":
            stats.method = "open3d_qem"
            import open3d as o3d

            o3d_mesh = o3d.geometry.TriangleMesh()
            o3d_mesh.vertices = o3d.utility.Vector3dVector(m.vertices)
            o3d_mesh.triangles = o3d.utility.Vector3iVector(m.faces)
            o3d_mesh = o3d_mesh.simplify_quadric_decimation(target_number_of_triangles=actual_target)
            m = trimesh.Trimesh(
                vertices=np.asarray(o3d_mesh.vertices),
                faces=np.asarray(o3d_mesh.triangles),
                process=False,
            )
            # Re-apply vertex colors if present
            if mesh.visual is not None and hasattr(mesh.visual, "vertex_colors"):
                # Can't reliably map colors after Open3D decimation
                pass
        else:
            raise ValueError(f"Unknown decimation method: {method}")
    except Exception as exc:
        logger.error("Decimation failed: %s", exc)
        raise

    # Post-conditions
    stats.faces_after = len(m.faces)
    stats.vertices_after = len(m.vertices)
    stats.within_budget = stats.faces_after <= int(target_faces * (1 + tolerance))
    stats.geometric_error = _geometric_error(mesh, m)
    stats.has_nan = bool(np.isnan(m.vertices).any()) if len(m.vertices) > 0 else False
    stats.has_texture_preserved = (
        mesh.visual is not None
        and hasattr(mesh.visual, "uv")
        and mesh.visual.uv is not None
        and m.visual is not None
        and hasattr(m.visual, "uv")
        and m.visual.uv is not None
    )

    # Warning for over-budget
    if not stats.within_budget:
        stats.warning = (
            f"Decimation result ({stats.faces_after} faces) exceeds budget "
            f"({target_faces} faces) by more than {tolerance * 100:.0f}%."
        )
        logger.warning(stats.warning)

    # Warning for NaN
    if stats.has_nan:
        stats.warning = "Decimated mesh contains NaN vertices."
        logger.warning(stats.warning)

    # UV/texture preservation note
    # QEM decimation (trimesh/Open3D) operates on geometry only.
    # UVs are NOT reliably preserved. Strategy: decimate before UV unwrap (Variant B)
    # or re-bake/transfer textures after decimation (Variant A).
    if mesh.visual is not None and hasattr(mesh.visual, "uv") and mesh.visual.uv is not None:
        if not stats.has_texture_preserved:
            logger.info(
                "UVs present on input but not preserved by QEM decimation. "
                "Strategy: decimate before UV unwrap (Variant B) or re-bake (Variant A)."
            )

    return m, stats


def decimate_to_tier(
    mesh: trimesh.Trimesh,
    tier: str = "standard",
    method: str = "trimesh",
) -> tuple[trimesh.Trimesh, DecimationStats]:
    """Convenience: decimate to a named tier budget."""
    if tier not in TIER_BUDGETS:
        raise ValueError(f"Unknown tier '{tier}'. Available: {list(TIER_BUDGETS)}")
    return decimate_mesh(mesh, target_faces=TIER_BUDGETS[tier], tier=tier, method=method)
