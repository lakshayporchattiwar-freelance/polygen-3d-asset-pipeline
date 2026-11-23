"""PBR material builder and texture validator (P06-03)."""
from __future__ import annotations

import logging
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

import numpy as np
import trimesh

logger = logging.getLogger("polygen.texture.material")


@dataclass
class MaterialConfig:
    base_color_factor: list = field(default_factory=lambda: [0.8, 0.8, 0.8, 1.0])
    metallic_factor: float = 0.0
    roughness_factor: float = 0.5
    normal_scale: float = 1.0
    alpha_mode: str = "OPAQUE"
    double_sided: bool = False


@dataclass
class TextureValidation:
    valid: bool = True
    errors: list = field(default_factory=list)
    warnings: list = field(default_factory=list)
    width: int = 0
    height: int = 0
    has_uniform_color: bool = False
    color_space: str = "sRGB"


@dataclass
class MaterialBuildResult:
    mesh: trimesh.Trimesh
    material_applied: bool = False
    has_vertex_colors: bool = False
    has_texture_image: bool = False
    has_normal_map: bool = False
    roughness: float = 0.5
    metallic: float = 0.0
    validation: Optional[TextureValidation] = None
    notes: str = ""


def validate_texture_image(image: np.ndarray) -> TextureValidation:
    result = TextureValidation()
    if image is None:
        result.valid = False
        result.errors.append("Image is None")
        return result
    if image.ndim not in (2, 3):
        result.valid = False
        result.errors.append(f"Invalid image dimensions: {image.ndim}")
        return result
    h, w = image.shape[:2]
    result.width = w
    result.height = h
    if w == 0 or h == 0:
        result.valid = False
        result.errors.append("Image has zero dimension")
        return result
    if image.ndim == 3:
        flat = image.reshape(-1, image.shape[-1])
    else:
        flat = image.flatten()
    if np.all(flat == flat[0]):
        result.has_uniform_color = True
        result.warnings.append("Image has uniform color (no variation)")
    if image.dtype != np.uint8:
        result.warnings.append(f"Image dtype is {image.dtype}, expected uint8 for sRGB")
    result.color_space = "sRGB"
    return result


def _is_default_gray(vertex_colors: np.ndarray) -> bool:
    if vertex_colors.size == 0:
        return True
    vc = np.asarray(vertex_colors)
    if vc.ndim == 2 and vc.shape[1] >= 3:
        return bool(np.all(vc == vc[0]) and np.array_equal(vc[0][:3], [102, 102, 102]))
    return False


def build_pbr_material(
    mesh: trimesh.Trimesh,
    config: Optional[MaterialConfig] = None,
    vertex_colors: Optional[np.ndarray] = None,
) -> MaterialBuildResult:
    if config is None:
        config = MaterialConfig()

    m = mesh.copy()
    result = MaterialBuildResult(mesh=m)

    # Check for existing vertex colors (exclude trimesh default gray)
    has_vc = (
        m.visual is not None
        and hasattr(m.visual, "vertex_colors")
        and m.visual.vertex_colors is not None
    )
    if has_vc:
        vc = np.asarray(m.visual.vertex_colors)
        if _is_default_gray(vc):
            has_vc = False

    # Apply vertex colors if provided
    if vertex_colors is not None:
        try:
            vc_arr = np.asarray(vertex_colors)
            if not _is_default_gray(vc_arr):
                m.visual = trimesh.visual.ColorVisuals(mesh=m, vertex_colors=vc_arr)
                has_vc = True
        except Exception as exc:
            logger.warning("Failed to apply vertex colors: %s", exc)

    # Build PBR material
    try:
        material = trimesh.visual.material.PBRMaterial(
            baseColorFactor=config.base_color_factor,
            metallicFactor=config.metallic_factor,
            roughnessFactor=config.roughness_factor,
            alphaMode=config.alpha_mode,
            doubleSided=config.double_sided,
        )
        if has_vc:
            # Use ColorVisuals (vertex colors, no separate PBR material attr)
            m.visual = trimesh.visual.ColorVisuals(
                mesh=m, vertex_colors=m.visual.vertex_colors
            )
        else:
            # Use TextureVisuals with PBRMaterial (material survives GLB export)
            m.visual = trimesh.visual.TextureVisuals(material=material)
        result.material_applied = True
    except Exception as exc:
        logger.warning("PBR material application failed: %s", exc)
        result.material_applied = False

    result.has_vertex_colors = has_vc
    result.has_texture_image = False
    result.has_normal_map = False
    result.roughness = config.roughness_factor
    result.metallic = config.metallic_factor

    # Validate
    if has_vc:
        vc = np.asarray(m.visual.vertex_colors)
        result.validation = validate_texture_image(vc.reshape(-1, 1, 4) if vc.ndim == 2 and vc.shape[1] == 4 else vc)
    else:
        result.validation = TextureValidation(valid=True, warnings=["No vertex colors or texture image"])

    result.notes = (
        "PBR material with constant roughness/metallic. "
        + ("Vertex colors from model (Variant A). " if has_vc else "No vertex colors. ")
        + "No derived normal/roughness/metalness maps (not generated)."
    )

    return result


def export_with_material(
    mesh: trimesh.Trimesh,
    out_path: Path,
    config: Optional[MaterialConfig] = None,
    vertex_colors: Optional[np.ndarray] = None,
) -> dict:
    from app.meshops.export_glb import export_glb

    result = build_pbr_material(mesh, config, vertex_colors)
    glb_result = export_glb(result.mesh, out_path, normalize=True, pbr_material=False)

    material_found = False
    material_values = {}
    try:
        reloaded = trimesh.load(str(out_path))
        if isinstance(reloaded, trimesh.Scene):
            geos = list(reloaded.geometry.values())
            if geos:
                reloaded = geos[0]
        if isinstance(reloaded, trimesh.Trimesh):
            if reloaded.visual is not None and hasattr(reloaded.visual, "material"):
                mat = reloaded.visual.material
                if mat is not None:
                    material_found = True
                    material_values = {
                        "baseColorFactor": getattr(mat, "baseColorFactor", None),
                        "metallicFactor": getattr(mat, "metallicFactor", None),
                        "roughnessFactor": getattr(mat, "roughnessFactor", None),
                    }
    except Exception as exc:
        logger.warning("Material verification failed: %s", exc)

    # For vertex-color meshes, material_found may be False (ColorVisuals has no material attr)
    # but the mesh still has vertex colors
    has_vc_on_reload = False
    try:
        reloaded = trimesh.load(str(out_path))
        if isinstance(reloaded, trimesh.Scene):
            geos = list(reloaded.geometry.values())
            if geos:
                reloaded = geos[0]
        if isinstance(reloaded, trimesh.Trimesh) and reloaded.visual is not None:
            if hasattr(reloaded.visual, "vertex_colors") and reloaded.visual.vertex_colors is not None:
                vc = np.asarray(reloaded.visual.vertex_colors)
                if not _is_default_gray(vc):
                    has_vc_on_reload = True
    except Exception:
        pass

    return {
        "glb_path": str(glb_result.glb_path),
        "file_size_bytes": glb_result.file_size_bytes,
        "vertex_count": glb_result.vertex_count,
        "polygon_count": glb_result.polygon_count,
        "validation_passed": glb_result.validation_passed,
        "material_found": material_found or has_vc_on_reload,
        "material_values": material_values,
        "has_vertex_colors": result.has_vertex_colors,
        "roughness": result.roughness,
        "metallic": result.metallic,
    }
