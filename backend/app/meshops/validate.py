"""Mesh loading, inspection and validation (P07-01)."""
from __future__ import annotations

import logging
import math
from pathlib import Path
from typing import List, Optional, Union

import numpy as np
import trimesh

from app.schemas.mesh import BoundingBox, IssueLevel, MeshIssue, MeshReport

logger = logging.getLogger("polygen.meshops.validate")

# Configurable thresholds
DEGENERATE_FACE_THRESHOLD = 0  # max allowed degenerate faces
MAX_COMPONENTS_WARN = 5  # warn if more than this many connected components


def load_mesh(path: Union[str, Path]) -> trimesh.Trimesh:
    """Load a mesh from file. Handles Scene (multi-geometry) by merging."""
    loaded = trimesh.load(str(path), force="mesh")
    if isinstance(loaded, trimesh.Scene):
        # Merge all geometries
        meshes = [g for g in loaded.geometry.values() if isinstance(g, trimesh.Trimesh)]
        if not meshes:
            raise ValueError("No mesh geometry found in file.")
        if len(meshes) == 1:
            return meshes[0]
        merged = trimesh.util.concatenate(meshes)
        merged.metadata["merged_count"] = len(meshes)
        return merged
    if not isinstance(loaded, trimesh.Trimesh):
        raise ValueError(f"Unsupported mesh type: {type(loaded)}")
    return loaded


def inspect_mesh(mesh: trimesh.Trimesh) -> MeshReport:
    """Inspect a mesh and return a structured report. Does not mutate input."""
    # Work on a copy to avoid mutation
    m = mesh.copy()

    report = MeshReport(
        vertices=len(m.vertices),
        faces=len(m.faces),
    )

    # Handle empty mesh early
    if len(m.vertices) == 0 or len(m.faces) == 0:
        report.issues.append(MeshIssue(
            level=IssueLevel.fail, code="EMPTY_MESH", message="Mesh has no vertices or faces."
        ))
        report.status = IssueLevel.fail
        return report

    # Bounding box
    if len(m.vertices) > 0:
        vmin = m.vertices.min(axis=0).tolist()
        vmax = m.vertices.max(axis=0).tolist()
        report.bounding_box = BoundingBox(
            min=vmin,
            max=vmax,
            size=[vmax[i] - vmin[i] for i in range(3)],
        )

    # NaN / Inf
    if len(m.vertices) > 0:
        report.has_nan = bool(np.isnan(m.vertices).any())
        report.has_inf = bool(np.isinf(m.vertices).any())

    # Watertight
    try:
        report.is_watertight = bool(m.is_watertight)
    except Exception:
        report.is_watertight = False

    # Manifold (edge manifold)
    try:
        # An edge is manifold if it's shared by exactly 2 faces
        edges = m.edges_sorted
        unique, counts = np.unique(edges, axis=0, return_counts=True)
        report.is_manifold = bool((counts == 2).all()) if len(counts) > 0 else True
    except Exception:
        report.is_manifold = False

    # Degenerate faces
    try:
        degenerate = 0
        for f in m.faces:
            v0, v1, v2 = m.vertices[f[0]], m.vertices[f[1]], m.vertices[f[2]]
            # Check for zero area
            cross = np.cross(v1 - v0, v2 - v0)
            if np.linalg.norm(cross) < 1e-12:
                degenerate += 1
        report.degenerate_faces = degenerate
    except Exception:
        report.degenerate_faces = 0

    # Duplicate faces
    try:
        sorted_faces = np.sort(m.faces, axis=1)
        unique_faces = np.unique(sorted_faces, axis=0)
        report.duplicate_faces = len(m.faces) - len(unique_faces)
    except Exception:
        report.duplicate_faces = 0

    # Connected components
    try:
        components = m.split(only_watertight=False)
        report.connected_components = len(components) if isinstance(components, list) else 1
    except Exception:
        report.connected_components = 1

    # Normals
    report.has_normals = m.vertex_normals is not None and len(m.vertex_normals) == len(m.vertices)

    # UV
    report.has_uv = m.visual is not None and hasattr(m.visual, "uv") and m.visual.uv is not None

    # Merged geometries
    report.merged_geometries = m.metadata.get("merged_count", 1)

    # Build issues
    issues: List[MeshIssue] = []
    if report.has_nan:
        issues.append(MeshIssue(level=IssueLevel.fail, code="NAN_VERTICES", message="Mesh contains NaN vertices."))
    if report.has_inf:
        issues.append(MeshIssue(level=IssueLevel.fail, code="INF_VERTICES", message="Mesh contains infinite vertices."))
    if report.degenerate_faces > DEGENERATE_FACE_THRESHOLD:
        issues.append(MeshIssue(
            level=IssueLevel.warn,
            code="DEGENERATE_FACES",
            message=f"{report.degenerate_faces} degenerate (zero-area) faces found.",
        ))
    if report.duplicate_faces > 0:
        issues.append(MeshIssue(
            level=IssueLevel.warn,
            code="DUPLICATE_FACES",
            message=f"{report.duplicate_faces} duplicate faces found.",
        ))
    if report.connected_components > MAX_COMPONENTS_WARN:
        issues.append(MeshIssue(
            level=IssueLevel.warn,
            code="MANY_COMPONENTS",
            message=f"{report.connected_components} connected components (threshold {MAX_COMPONENTS_WARN}).",
        ))
    if not report.is_watertight:
        issues.append(MeshIssue(
            level=IssueLevel.warn,
            code="NOT_WATERTIGHT",
            message="Mesh is not watertight.",
        ))

    report.issues = issues

    # Overall status
    if any(i.level == IssueLevel.fail for i in issues):
        report.status = IssueLevel.fail
    elif any(i.level == IssueLevel.warn for i in issues):
        report.status = IssueLevel.warn
    else:
        report.status = IssueLevel.pass_level

    return report


def validate_mesh(mesh: trimesh.Trimesh) -> MeshReport:
    """Validate a mesh and return its report. Convenience wrapper."""
    return inspect_mesh(mesh)
