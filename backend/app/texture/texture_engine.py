"""Texture engine (P06-01, P06-03)."""
from __future__ import annotations

import logging
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

import numpy as np
import trimesh

from app.adapters.base import RawMesh

logger = logging.getLogger("polygen.texture.engine")


@dataclass
class TextureResult:
    mesh: trimesh.Trimesh
    has_texture: bool
    texture_type: str  # "vertex_color", "uv_atlas", "none"
    has_uv: bool = False
    has_pbr: bool = False
    base_color: Optional[list] = None
    roughness: float = 0.5
    metallic: float = 0.0
    notes: str = ""


class TextureStrategy(ABC):
    """Abstract texture strategy."""

    @abstractmethod
    def apply(self, mesh: trimesh.Trimesh, raw: Optional[RawMesh] = None) -> TextureResult:
        ...

    @property
    @abstractmethod
    def name(self) -> str:
        ...


class NativeTextureStrategy(TextureStrategy):
    """Variant A: model produces vertex colors (e.g., Shap-E).

    No additional texture synthesis needed — vertex colors are the texture.
    PBR material uses constant roughness/metallic (no derived maps).
    """

    @property
    def name(self) -> str:
        return "native"

    def apply(self, mesh: trimesh.Trimesh, raw: Optional[RawMesh] = None) -> TextureResult:
        has_vc = (
            mesh.visual is not None
            and hasattr(mesh.visual, "vertex_colors")
            and mesh.visual.vertex_colors is not None
        )
        # Trimesh assigns default gray (102,102,102,255) to meshes without
        # explicit colors — treat uniform default as "no texture".
        if has_vc:
            vc = np.asarray(mesh.visual.vertex_colors)
            if vc.size > 0 and np.all(vc == vc[0]):
                # All vertices same color — likely default, not a real texture
                # But allow non-gray uniform colors (explicitly set)
                if np.array_equal(vc[0], [102, 102, 102, 255]):
                    has_vc = False
        # Also check raw mesh
        if not has_vc and raw is not None and raw.vertex_colors is not None:
            try:
                mesh.visual = trimesh.visual.ColorVisuals(
                    mesh=mesh, vertex_colors=np.array(raw.vertex_colors)
                )
                has_vc = True
            except Exception as exc:
                logger.warning("Failed to apply vertex colors: %s", exc)

        return TextureResult(
            mesh=mesh,
            has_texture=has_vc,
            texture_type="vertex_color" if has_vc else "none",
            has_uv=False,
            has_pbr=False,
            roughness=0.5,
            metallic=0.0,
            notes="Vertex colors from model (Variant A). No UV atlas. PBR uses constant roughness/metallic.",
        )


class ProjectionTextureStrategy(TextureStrategy):
    """Variant B: geometry-only model → UV unwrap + SD/ControlNet texture synthesis.

    NOT YET IMPLEMENTED — requires Stable Diffusion + ControlNet (heavy VRAM).
    This is a placeholder that performs UV unwrapping only.
    """

    @property
    def name(self) -> str:
        return "projection"

    def apply(self, mesh: trimesh.Trimesh, raw: Optional[RawMesh] = None) -> TextureResult:
        from app.texture.uv import unwrap_uv

        uv_result = unwrap_uv(mesh)
        mesh = uv_result.mesh

        return TextureResult(
            mesh=mesh,
            has_texture=False,
            texture_type="none",
            has_uv=True,
            has_pbr=False,
            notes="UV unwrapped via xatlas. Texture synthesis (SD+ControlNet) NOT implemented — requires additional VRAM and model download. Base color only.",
        )


def create_texture_engine(strategy: str = "native") -> TextureStrategy:
    if strategy == "native":
        return NativeTextureStrategy()
    elif strategy == "projection":
        return ProjectionTextureStrategy()
    else:
        raise ValueError(f"Unknown texture strategy: {strategy}")
