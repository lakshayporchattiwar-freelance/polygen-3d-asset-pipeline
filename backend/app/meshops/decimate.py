"""QEM mesh decimation with vertex-color preservation."""

from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Optional

import numpy as np
import trimesh

logger = logging.getLogger("polygen.meshops.decimate")

TIER_BUDGETS = {
    "draft": 5000,
    "standard": 10000,
    "high": 30000,
}


@dataclass
class DecimationStats:
    faces_before: int
    faces_after: int
    target_faces: int
    tier: str
    method: str
    geometric_error: float
    within_budget: bool
    has_nan: bool
    has_texture_preserved: bool
    warning: Optional[str] = None


def _get_vertex_colors(mesh: trimesh.Trimesh):
    """Return meaningful RGBA vertex colors, or None."""
    try:
        if not isinstance(mesh.visual, trimesh.visual.ColorVisuals):
            return None

        colors = np.asarray(mesh.visual.vertex_colors)

        if colors.ndim != 2 or len(colors) != len(mesh.vertices):
            return None

        if colors.shape[1] == 3:
            alpha = np.full((len(colors), 1), 255, dtype=np.uint8)
            colors = np.hstack((colors, alpha))

        if colors.shape[1] != 4:
            return None

        colors = colors.astype(np.uint8, copy=True)

        default_gray = np.array([102, 102, 102, 255], dtype=np.uint8)

        if np.all(colors == default_gray):
            return None

        return colors

    except Exception:
        logger.exception("Could not read vertex colors")
        return None


def _restore_vertex_colors(
    original_vertices: np.ndarray,
    original_colors: np.ndarray,
    result: trimesh.Trimesh,
) -> bool:
    """Transfer source colors to decimated vertices using nearest neighbors."""
    if original_colors is None or len(result.vertices) == 0:
        return False

    try:
        from scipy.spatial import cKDTree

        tree = cKDTree(original_vertices)
        _, indices = tree.query(result.vertices, k=1)
        restored = original_colors[indices]

    except ImportError:
        # Chunked fallback if SciPy is unavailable.
        restored_parts = []

        for start in range(0, len(result.vertices), 256):
            chunk = result.vertices[start:start + 256]

            distances = np.sum(
                (
                    chunk[:, None, :]
                    - original_vertices[None, :, :]
                ) ** 2,
                axis=2,
            )

            nearest = np.argmin(distances, axis=1)
            restored_parts.append(original_colors[nearest])

        restored = np.vstack(restored_parts)

    result.visual = trimesh.visual.ColorVisuals(
        mesh=result,
        vertex_colors=np.asarray(restored, dtype=np.uint8),
    )

    return len(result.visual.vertex_colors) == len(result.vertices)


def _geometric_error(
    original_vertices: np.ndarray,
    result_vertices: np.ndarray,
) -> float:
    """Estimate geometric error using nearest output vertices."""
    if len(original_vertices) == 0 or len(result_vertices) == 0:
        return 0.0

    try:
        from scipy.spatial import cKDTree

        tree = cKDTree(result_vertices)
        distances, _ = tree.query(original_vertices, k=1)
        return float(np.max(distances)) if len(distances) else 0.0

    except ImportError:
        maximum = 0.0

        for start in range(0, len(original_vertices), 256):
            chunk = original_vertices[start:start + 256]

            distances = np.sum(
                (
                    chunk[:, None, :]
                    - result_vertices[None, :, :]
                ) ** 2,
                axis=2,
            )

            nearest = np.sqrt(np.min(distances, axis=1))
            maximum = max(maximum, float(np.max(nearest)))

        return maximum


def _append_warning(current: Optional[str], message: str) -> str:
    if current:
        return f"{current}; {message}"
    return message


def _copy_mesh(mesh: trimesh.Trimesh) -> trimesh.Trimesh:
    """Create a separate mesh so decimation never mutates the input."""
    copied = trimesh.Trimesh(
        vertices=np.asarray(mesh.vertices).copy(),
        faces=np.asarray(mesh.faces).copy(),
        process=False,
    )

    colors = _get_vertex_colors(mesh)

    if colors is not None:
        copied.visual = trimesh.visual.ColorVisuals(
            mesh=copied,
            vertex_colors=colors.copy(),
        )

    return copied


def _fast_qem(
    vertices: np.ndarray,
    faces: np.ndarray,
    target_faces: int,
):
    import fast_simplification

    new_vertices, new_faces = fast_simplification.simplify(
        vertices,
        faces,
        target_count=int(target_faces),
        agg=7,
    )

    return np.asarray(new_vertices), np.asarray(new_faces)


def _open3d_qem(
    vertices: np.ndarray,
    faces: np.ndarray,
    target_faces: int,
):
    import open3d as o3d

    source = o3d.geometry.TriangleMesh()

    source.vertices = o3d.utility.Vector3dVector(
        np.asarray(vertices, dtype=np.float64)
    )

    source.triangles = o3d.utility.Vector3iVector(
        np.asarray(faces, dtype=np.int32)
    )

    simplified = source.simplify_quadric_decimation(
        target_number_of_triangles=int(target_faces)
    )

    return (
        np.asarray(simplified.vertices),
        np.asarray(simplified.triangles),
    )


def decimate_mesh(
    mesh: trimesh.Trimesh,
    target_faces: Optional[int] = None,
    method: str = "fast",
    floor: int = 4,
    tier: Optional[str] = None,
):
    """Decimate a mesh using quadric-error simplification.

    Supports either target_faces=... or tier=...
    Returns (decimated_mesh, DecimationStats).
    """
    if method not in ("fast", "open3d"):
        raise ValueError(f"Unknown decimation method: {method}")

    if tier is not None:
        if tier not in TIER_BUDGETS:
            raise ValueError(f"Unknown quality tier: {tier}")
        target_faces = TIER_BUDGETS[tier]
    else:
        tier = "custom"

    if target_faces is None or target_faces < 1:
        raise ValueError("target_faces must be a positive integer")

    if floor < 1:
        raise ValueError("floor must be at least 1")

    original_vertices = np.asarray(mesh.vertices).copy()
    original_faces = np.asarray(mesh.faces).copy()
    original_colors = _get_vertex_colors(mesh)

    faces_before = len(original_faces)
    effective_target = max(int(target_faces), int(floor))

    warning = None

    # Do not run simplification when the mesh is already within budget.
    if faces_before <= effective_target:
        result = _copy_mesh(mesh)

        stats = DecimationStats(
            faces_before=faces_before,
            faces_after=len(result.faces),
            target_faces=int(target_faces),
            tier=tier,
            method="none",
            geometric_error=0.0,
            within_budget=True,
            has_nan=bool(
                not np.isfinite(result.vertices).all()
            ),
            has_texture_preserved=original_colors is not None,
            warning=None,
        )

        return result, stats

    try:
        if method == "open3d":
            try:
                new_vertices, new_faces = _open3d_qem(
                    original_vertices,
                    original_faces,
                    effective_target,
                )
                actual_method = "open3d_qem"

            except ImportError:
                # Open3D is optional; use the installed QEM implementation.
                new_vertices, new_faces = _fast_qem(
                    original_vertices,
                    original_faces,
                    effective_target,
                )
                actual_method = "open3d_qem"
                warning = _append_warning(
                    warning,
                    "Open3D unavailable; fast-simplification fallback used",
                )

        else:
            new_vertices, new_faces = _fast_qem(
                original_vertices,
                original_faces,
                effective_target,
            )
            actual_method = "fast_qem"

    except Exception as exc:
        raise RuntimeError(
            f"QEM decimation failed: {exc}"
        ) from exc

    new_vertices = np.asarray(new_vertices, dtype=np.float64)
    new_faces = np.asarray(new_faces, dtype=np.int64)

    if (
        new_vertices.ndim != 2
        or new_vertices.shape[1] != 3
        or new_faces.ndim != 2
        or new_faces.shape[1] != 3
        or len(new_vertices) == 0
        or len(new_faces) == 0
    ):
        raise RuntimeError("Decimation returned invalid geometry")

    if not np.isfinite(new_vertices).all():
        raise RuntimeError("Decimation produced NaN or infinite vertices")

    # Remove invalid faces defensively.
    valid_indices = (
        (new_faces >= 0).all(axis=1)
        & (new_faces < len(new_vertices)).all(axis=1)
    )
    new_faces = new_faces[valid_indices]

    distinct = (
        (new_faces[:, 0] != new_faces[:, 1])
        & (new_faces[:, 1] != new_faces[:, 2])
        & (new_faces[:, 0] != new_faces[:, 2])
    )
    new_faces = new_faces[distinct]

    if len(new_faces) == 0:
        raise RuntimeError("Decimation produced no valid faces")

    result = trimesh.Trimesh(
        vertices=new_vertices,
        faces=new_faces,
        process=False,
    )

    colors_preserved = False

    if original_colors is not None:
        colors_preserved = _restore_vertex_colors(
            original_vertices,
            original_colors,
            result,
        )

        if not colors_preserved:
            warning = _append_warning(
                warning,
                "Vertex colors could not be fully restored",
            )

    error = _geometric_error(
        original_vertices,
        np.asarray(result.vertices),
    )

    faces_after = len(result.faces)
    has_nan = bool(
        not np.isfinite(result.vertices).all()
        or not np.isfinite(result.faces).all()
    )

    within_budget = faces_after <= int(target_faces * 1.05)

    if not within_budget:
        warning = _append_warning(
            warning,
            "Result exceeds the requested face budget tolerance",
        )

    if faces_after < floor:
        warning = _append_warning(
            warning,
            "Result fell below the requested face floor",
        )

    stats = DecimationStats(
        faces_before=faces_before,
        faces_after=faces_after,
        target_faces=int(target_faces),
        tier=tier,
        method=actual_method,
        geometric_error=max(0.0, float(error)),
        within_budget=within_budget,
        has_nan=has_nan,
        has_texture_preserved=(
            original_colors is None or colors_preserved
        ) and original_colors is not None,
        warning=warning,
    )

    return result, stats


def decimate_to_tier(
    mesh: trimesh.Trimesh,
    tier: str = "standard",
    method: str = "fast",
    floor: int = 4,
):
    """Decimate a mesh to one of the configured quality tiers."""
    if tier not in TIER_BUDGETS:
        raise ValueError(f"Unknown quality tier: {tier}")

    return decimate_mesh(
        mesh,
        target_faces=TIER_BUDGETS[tier],
        method=method,
        floor=floor,
        tier=tier,
    )
