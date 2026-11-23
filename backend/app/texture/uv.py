"""UV unwrapping (P06-02)."""
from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Optional, Tuple

import numpy as np
import trimesh
import xatlas

logger = logging.getLogger("polygen.texture.uv")


@dataclass
class UVResult:
    mesh: trimesh.Trimesh
    uv: np.ndarray
    vertex_count: int
    face_count: int
    has_seams: bool = False


def unwrap_uv(mesh: trimesh.Trimesh) -> UVResult:
    """Unwrap a mesh using xatlas. Returns a new mesh with UV coordinates.

    Does not mutate the input mesh.
    """
    m = mesh.copy()
    vmapping, indices, uvs = xatlas.parametrize(m.vertices, m.faces)

    # Build new mesh with remapped vertices and faces
    new_vertices = m.vertices[vmapping]
    new_faces = indices

    new_mesh = trimesh.Trimesh(
        vertices=new_vertices,
        faces=new_faces,
        process=False,
    )
    new_mesh.visual = trimesh.visual.TextureVisuals(uv=uvs)

    # Check for seams (vertices with multiple UV entries)
    has_seams = len(vmapping) != len(np.unique(vmapping))

    return UVResult(
        mesh=new_mesh,
        uv=uvs,
        vertex_count=len(new_vertices),
        face_count=len(new_faces),
        has_seams=has_seams,
    )
