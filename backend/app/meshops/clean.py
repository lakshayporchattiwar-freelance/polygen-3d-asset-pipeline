
"""Mesh cleanup, repair and normals (P07-02)."""
from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Optional

import numpy as np
import trimesh

from app.meshops.validate import inspect_mesh

logger = logging.getLogger("polygen.meshops.clean")

DEFAULT_VERTEX_MERGE_TOLERANCE = 1e-6
DEFAULT_MIN_FRAGMENT_FACES = 10
DEFAULT_MAX_REMOVAL_PERCENT = 50.0


@dataclass
class CleanupStats:
    vertices_before: int = 0
    faces_before: int = 0
    vertices_after: int = 0
    faces_after: int = 0
    duplicate_faces_removed: int = 0
    degenerate_faces_removed: int = 0
    vertices_merged: int = 0
    fragments_removed: int = 0
    holes_filled: int = 0
    normals_repaired: bool = False
    warning: Optional[str] = None

    @property
    def face_removal_percent(self) -> float:
        if self.faces_before == 0:
            return 0.0

        return (
            (self.faces_before - self.faces_after)
            / self.faces_before
            * 100.0
        )


def _get_vertex_colors(mesh: trimesh.Trimesh) -> Optional[np.ndarray]:
    """
    Return meaningful per-vertex RGBA colors.

    Supports both normalized floating-point colors ([0, 1])
    and integer colors ([0, 255]).
    """
    try:
        visual = mesh.visual

        if isinstance(visual, trimesh.visual.ColorVisuals):
            colors = np.asarray(visual.vertex_colors)

            if (
                colors.ndim != 2
                or len(colors) != len(mesh.vertices)
                or colors.shape[1] not in (3, 4)
            ):
                return None

            # Convert normalized floating-point colors to [0, 255].
            if np.issubdtype(colors.dtype, np.floating):
                colors = np.nan_to_num(
                    colors,
                    nan=0.0,
                    posinf=255.0,
                    neginf=0.0,
                )

                if colors.size > 0 and colors.max() <= 1.0:
                    colors = colors * 255.0

            # Clamp values before converting to uint8.
            colors = np.clip(colors, 0, 255).astype(
                np.uint8,
                copy=True,
            )

            # Add opaque alpha when only RGB is supplied.
            if colors.shape[1] == 3:
                alpha = np.full(
                    (len(colors), 1),
                    255,
                    dtype=np.uint8,
                )
                colors = np.hstack((colors, alpha))

            # Ignore Trimesh's default gray for uncolored meshes.
            default_gray = np.array(
                [102, 102, 102, 255],
                dtype=np.uint8,
            )

            if np.all(colors == default_gray):
                return None

            return colors

    except Exception as exc:
        logger.debug(
            "Could not read vertex colors: %s",
            exc,
        )

    return None


def _restore_vertex_colors(
    mesh: trimesh.Trimesh,
    source_vertices: np.ndarray,
    source_colors: Optional[np.ndarray],
) -> trimesh.Trimesh:
    """Restore colors by mapping each output vertex to its nearest source vertex."""
    if source_colors is None or len(mesh.vertices) == 0:
        return mesh

    if len(source_vertices) == 0:
        return mesh

    try:
        from scipy.spatial import cKDTree

        tree = cKDTree(source_vertices)

        _, indices = tree.query(
            mesh.vertices,
            k=1,
        )

        mapped_colors = source_colors[
            np.asarray(indices, dtype=np.int64)
        ]

        mesh.visual = trimesh.visual.ColorVisuals(
            mesh=mesh,
            vertex_colors=mapped_colors,
        )

    except Exception as exc:
        logger.warning(
            "Vertex color restoration failed: %s",
            exc,
        )

    return mesh


def clean_mesh(
    mesh: trimesh.Trimesh,
    merge_vertices: bool = True,
    merge_tolerance: float = DEFAULT_VERTEX_MERGE_TOLERANCE,
    remove_degenerate: bool = True,
    remove_duplicates: bool = True,
    remove_fragments: bool = True,
    min_fragment_faces: int = DEFAULT_MIN_FRAGMENT_FACES,
    repair_normals: bool = True,
    fill_holes: bool = False,
    max_removal_percent: float = DEFAULT_MAX_REMOVAL_PERCENT,
) -> tuple[trimesh.Trimesh, CleanupStats]:
    """Clean and repair a mesh without mutating the input."""
    stats = CleanupStats()

    stats.vertices_before = len(mesh.vertices)
    stats.faces_before = len(mesh.faces)

    m = mesh.copy()

    # Capture colors before topology-changing operations.
    source_vertices = np.asarray(m.vertices).copy()
    source_colors = _get_vertex_colors(m)

    # 1. Remove degenerate faces.
    if remove_degenerate and len(m.faces) > 0:
        degenerate_mask = np.zeros(
            len(m.faces),
            dtype=bool,
        )

        for i, face in enumerate(m.faces):
            v0, v1, v2 = m.vertices[face]
            cross = np.cross(v1 - v0, v2 - v0)

            if np.linalg.norm(cross) < 1e-12:
                degenerate_mask[i] = True

        n_degen = int(degenerate_mask.sum())

        if n_degen > 0:
            m.update_faces(~degenerate_mask)
            m.remove_unreferenced_vertices()

        stats.degenerate_faces_removed = n_degen

    # 2. Remove duplicate faces.
    if remove_duplicates and len(m.faces) > 0:
        sorted_faces = np.sort(
            m.faces,
            axis=1,
        )

        _, unique_idx = np.unique(
            sorted_faces,
            axis=0,
            return_index=True,
        )

        n_dup = len(m.faces) - len(unique_idx)

        if n_dup > 0:
            keep_mask = np.zeros(
                len(m.faces),
                dtype=bool,
            )

            keep_mask[unique_idx] = True

            m.update_faces(keep_mask)
            m.remove_unreferenced_vertices()

        stats.duplicate_faces_removed = n_dup

    # 3. Merge near-coincident vertices.
    if merge_vertices and len(m.vertices) > 0:
        verts_before = len(m.vertices)

        m.merge_vertices(merge_tolerance)

        stats.vertices_merged = (
            verts_before - len(m.vertices)
        )

    # 4. Remove tiny disconnected fragments.
    if remove_fragments and len(m.faces) > 0:
        try:
            components = m.split(
                only_watertight=False,
            )

            if isinstance(components, list) and len(components) > 1:
                large_components = [
                    component
                    for component in components
                    if len(component.faces) >= min_fragment_faces
                ]

                if (
                    large_components
                    and len(large_components) < len(components)
                ):
                    stats.fragments_removed = (
                        len(components) - len(large_components)
                    )

                    m = trimesh.util.concatenate(
                        large_components
                    )

        except Exception as exc:
            logger.warning(
                "Fragment removal failed: %s",
                exc,
            )

    # Restore colors after all topology-changing operations.
    m = _restore_vertex_colors(
        m,
        source_vertices,
        source_colors,
    )

    # 5. Repair normals.
    if repair_normals and len(m.faces) > 0:
        try:
            m.fix_normals()
            stats.normals_repaired = True

        except Exception as exc:
            logger.warning(
                "Normal repair failed: %s",
                exc,
            )

    # 6. Fill holes if configured.
    if fill_holes:
        try:
            trimesh.repair.fill_holes(m)
            stats.holes_filled = 0

        except Exception as exc:
            logger.warning(
                "Hole filling failed: %s",
                exc,
            )

    stats.vertices_after = len(m.vertices)
    stats.faces_after = len(m.faces)

    if stats.face_removal_percent > max_removal_percent:
        stats.warning = (
            f"Cleanup removed {stats.face_removal_percent:.1f}% of faces "
            f"(threshold {max_removal_percent}%)."
        )

        logger.warning(stats.warning)

    return m, stats
