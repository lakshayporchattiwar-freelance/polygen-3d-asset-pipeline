"""Mesh cleanup, repair and normals (P07-02)."""
from __future__ import annotations

import logging
from dataclasses import dataclass, field
from typing import List, Optional

import numpy as np
import trimesh

from app.meshops.validate import inspect_mesh

logger = logging.getLogger("polygen.meshops.clean")

# Configurable thresholds
DEFAULT_VERTEX_MERGE_TOLERANCE = 1e-6
DEFAULT_MIN_FRAGMENT_FACES = 10
DEFAULT_MAX_REMOVAL_PERCENT = 50.0  # warn if more than this % of faces removed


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
        return (self.faces_before - self.faces_after) / self.faces_before * 100.0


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
    """Clean and repair a mesh. Returns (cleaned_mesh, stats). Does not mutate input."""
    stats = CleanupStats()
    stats.vertices_before = len(mesh.vertices)
    stats.faces_before = len(mesh.faces)

    # Work on a copy
    m = mesh.copy()

    # 1. Remove degenerate faces (zero area)
    if remove_degenerate and len(m.faces) > 0:
        degenerate_mask = np.zeros(len(m.faces), dtype=bool)
        for i, f in enumerate(m.faces):
            v0, v1, v2 = m.vertices[f[0]], m.vertices[f[1]], m.vertices[f[2]]
            cross = np.cross(v1 - v0, v2 - v0)
            if np.linalg.norm(cross) < 1e-12:
                degenerate_mask[i] = True
        n_degen = int(degenerate_mask.sum())
        if n_degen > 0:
            m.update_faces(~degenerate_mask)
            m.remove_unreferenced_vertices()
        stats.degenerate_faces_removed = n_degen

    # 2. Remove duplicate faces
    if remove_duplicates and len(m.faces) > 0:
        sorted_faces = np.sort(m.faces, axis=1)
        _, unique_idx = np.unique(sorted_faces, axis=0, return_index=True)
        n_dup = len(m.faces) - len(unique_idx)
        if n_dup > 0:
            m.update_faces(np.isin(np.arange(len(m.faces)), unique_idx))
            m.remove_unreferenced_vertices()
        stats.duplicate_faces_removed = n_dup

    # 3. Merge near-coincident vertices
    if merge_vertices and len(m.vertices) > 0:
        # Use trimesh's merge (snapping)
        verts_before = len(m.vertices)
        m.merge_vertices(merge_tolerance)
        stats.vertices_merged = verts_before - len(m.vertices)

    # 4. Remove tiny disconnected fragments
    if remove_fragments and len(m.faces) > 0:
        try:
            components = m.split(only_watertight=False)
            if isinstance(components, list) and len(components) > 1:
                keep_faces = np.ones(len(m.faces), dtype=bool)
                # Map each face to its component
                # Simple approach: split and reassemble keeping large components
                large_components = [c for c in components if len(c.faces) >= min_fragment_faces]
                if large_components and len(large_components) < len(components):
                    n_removed = len(components) - len(large_components)
                    stats.fragments_removed = n_removed
                    m = trimesh.util.concatenate(large_components)
        except Exception as exc:
            logger.warning("Fragment removal failed: %s", exc)

    # 5. Repair normals
    if repair_normals and len(m.faces) > 0:
        try:
            m.fix_normals()
            stats.normals_repaired = True
        except Exception as exc:
            logger.warning("Normal repair failed: %s", exc)

    # 6. Fill small holes (if configured)
    if fill_holes:
        try:
            trimesh.repair.fill_holes(m)
            # Count is approximate; trimesh doesn't return count
            stats.holes_filled = 0  # placeholder
        except Exception as exc:
            logger.warning("Hole filling failed: %s", exc)

    stats.vertices_after = len(m.vertices)
    stats.faces_after = len(m.faces)

    # Warning for large removal
    if stats.face_removal_percent > max_removal_percent:
        stats.warning = (
            f"Cleanup removed {stats.face_removal_percent:.1f}% of faces "
            f"(threshold {max_removal_percent}%)."
        )
        logger.warning(stats.warning)

    return m, stats
