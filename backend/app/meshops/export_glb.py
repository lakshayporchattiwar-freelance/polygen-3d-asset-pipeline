
"""GLB/GLTF export module (P07-04)."""
from __future__ import annotations

import logging
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

import numpy as np
import trimesh

MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024  # 50 MB cap

logger = logging.getLogger("polygen.meshops.export_glb")


@dataclass
class ExportResult:
    glb_path: Path
    file_size_bytes: int
    vertex_count: int
    polygon_count: int
    has_texture: bool
    bounding_box: list = field(default_factory=list)
    validation_passed: bool = False
    validation_errors: list = field(default_factory=list)


@dataclass
class ComparisonReport:
    triangles_before: int = 0
    triangles_after: int = 0
    vertices_before: int = 0
    vertices_after: int = 0
    file_size_bytes: int = 0
    bounding_box_before: list = field(default_factory=list)
    bounding_box_after: list = field(default_factory=list)
    texture_before: bool = False
    texture_after: bool = False
    size_reduction_percent: float = 0.0


def _get_vertex_colors(mesh: trimesh.Trimesh):
    """Return meaningful per-vertex colors, or None if unavailable."""
    visual = getattr(mesh, "visual", None)

    if not isinstance(visual, trimesh.visual.ColorVisuals):
        return None

    colors = np.asarray(visual.vertex_colors)

    if colors.ndim != 2 or len(colors) != len(mesh.vertices):
        return None

    # Ignore Trimesh's default untextured gray color.
    default_gray = np.array([102, 102, 102, 255], dtype=np.uint8)

    if np.all(colors == default_gray):
        return None

    return colors.copy()


def _get_first_mesh(loaded):
    """Extract the first mesh from a loaded Trimesh object or scene."""
    if isinstance(loaded, trimesh.Scene):
        geometries = list(loaded.geometry.values())

        if not geometries:
            return None

        return geometries[0]

    if isinstance(loaded, trimesh.Trimesh):
        return loaded

    return None


def _normalize_mesh(mesh: trimesh.Trimesh) -> trimesh.Trimesh:
    """Center mesh at origin and scale to a unit bounding box."""
    m = mesh.copy()

    if len(m.vertices) == 0:
        return m

    centroid = m.bounds.mean(axis=0)
    m.apply_translation(-centroid)

    extents = m.bounds[1] - m.bounds[0]
    max_extent = float(extents.max())

    if max_extent > 0:
        m.apply_scale(1.0 / max_extent)

    return m


def export_glb(
    mesh: trimesh.Trimesh,
    out_path: Path,
    normalize: bool = True,
    pbr_material: bool = True,
) -> ExportResult:
    """Export a mesh to binary GLB and validate the reloaded result.

    Existing vertex colors are preserved. A default PBR material is
    assigned only when meaningful vertex colors are unavailable.
    """
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    m = mesh.copy()

    if normalize:
        m = _normalize_mesh(m)

    # Capture colors after normalization so validation compares against
    # the exact mesh that will be exported.
    vertex_colors = _get_vertex_colors(m)

    # Do not replace vertex colors with a default PBR material.
    if pbr_material and vertex_colors is None:
        try:
            material = trimesh.visual.material.PBRMaterial(
                baseColorFactor=[0.8, 0.8, 0.8, 1.0],
                metallicFactor=0.0,
                roughnessFactor=0.5,
            )

            m.visual = trimesh.visual.TextureVisuals(material=material)

        except Exception as exc:
            logger.warning("PBR material application failed: %s", exc)

    # Export as binary GLB.
    try:
        m.export(str(out_path), file_type="glb")
    except Exception as exc:
        raise RuntimeError(f"GLB export failed: {exc}") from exc

    file_size = out_path.stat().st_size

    # Validate by reloading.
    validation_passed = False
    validation_errors = []

    vertex_count = len(m.vertices)
    polygon_count = len(m.faces)
    has_texture = False

    try:
        loaded = trimesh.load(str(out_path))
        reloaded = _get_first_mesh(loaded)

        if reloaded is None:
            validation_errors.append(
                f"Reloaded object is not a Trimesh: {type(loaded)}"
            )

        else:
            if len(reloaded.vertices) != vertex_count:
                validation_errors.append(
                    f"Vertex count mismatch: "
                    f"{len(reloaded.vertices)} vs {vertex_count}"
                )

            if len(reloaded.faces) != polygon_count:
                validation_errors.append(
                    f"Face count mismatch: "
                    f"{len(reloaded.faces)} vs {polygon_count}"
                )

            reloaded_colors = _get_vertex_colors(reloaded)

            has_material = (
                reloaded.visual is not None
                and hasattr(reloaded.visual, "material")
                and reloaded.visual.material is not None
            )

            has_texture = (
                has_material or reloaded_colors is not None
            )

            # Validate that original vertex colors survived export.
            if vertex_colors is not None:
                if reloaded_colors is None:
                    validation_errors.append(
                        "Vertex colors were lost during GLB export."
                    )

                elif reloaded_colors.shape != vertex_colors.shape:
                    validation_errors.append(
                        "Vertex color dimensions changed during GLB export."
                    )

                elif not np.allclose(
                    reloaded_colors,
                    vertex_colors,
                    atol=1,
                ):
                    validation_errors.append(
                        "Vertex colors changed during GLB export."
                    )

            if not validation_errors:
                validation_passed = True

    except Exception as exc:
        validation_errors.append(
            f"Reload validation failed: {exc}"
        )

    # Enforce file size cap.
    if file_size > MAX_FILE_SIZE_BYTES:
        validation_errors.append(
            f"File size {file_size} exceeds cap {MAX_FILE_SIZE_BYTES}"
        )
        validation_passed = False

    result = ExportResult(
        glb_path=out_path,
        file_size_bytes=file_size,
        vertex_count=vertex_count,
        polygon_count=polygon_count,
        has_texture=has_texture,
        bounding_box=m.bounds.tolist() if len(m.vertices) > 0 else [],
        validation_passed=validation_passed,
        validation_errors=validation_errors,
    )

    if validation_errors:
        logger.warning(
            "GLB validation errors: %s",
            validation_errors,
        )
    else:
        logger.info(
            "GLB export validated: %s (%d verts, %d faces, %d bytes)",
            out_path,
            vertex_count,
            polygon_count,
            file_size,
        )

    return result


def export_glb_with_texture(
    mesh: trimesh.Trimesh,
    out_path: Path,
    vertex_colors: Optional[list] = None,
) -> ExportResult:
    """Export a mesh to GLB preserving vertex colors."""
    m = mesh.copy()

    if vertex_colors is not None:
        try:
            m.visual = trimesh.visual.ColorVisuals(
                mesh=m,
                vertex_colors=np.asarray(vertex_colors),
            )

        except Exception as exc:
            logger.warning(
                "Vertex color application failed: %s",
                exc,
            )

    return export_glb(
        m,
        out_path,
        normalize=True,
        pbr_material=False,
    )


def compare_before_after(
    mesh_before: trimesh.Trimesh,
    mesh_after: trimesh.Trimesh,
    glb_path: Optional[Path] = None,
) -> ComparisonReport:
    """Generate a before/after comparison report."""
    report = ComparisonReport()

    report.triangles_before = len(mesh_before.faces)
    report.triangles_after = len(mesh_after.faces)

    report.vertices_before = len(mesh_before.vertices)
    report.vertices_after = len(mesh_after.vertices)

    report.texture_before = (
        _get_vertex_colors(mesh_before) is not None
        or (
            mesh_before.visual is not None
            and hasattr(mesh_before.visual, "uv")
            and mesh_before.visual.uv is not None
        )
    )

    report.texture_after = (
        _get_vertex_colors(mesh_after) is not None
        or (
            mesh_after.visual is not None
            and hasattr(mesh_after.visual, "uv")
            and mesh_after.visual.uv is not None
        )
    )

    if len(mesh_before.vertices) > 0:
        report.bounding_box_before = mesh_before.bounds.tolist()

    if len(mesh_after.vertices) > 0:
        report.bounding_box_after = mesh_after.bounds.tolist()

    if glb_path is not None and Path(glb_path).exists():
        report.file_size_bytes = Path(glb_path).stat().st_size

    if report.triangles_before > 0:
        report.size_reduction_percent = (
            (
                report.triangles_before - report.triangles_after
            )
            / report.triangles_before
            * 100.0
        )

    return report
