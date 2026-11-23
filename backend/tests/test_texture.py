"""Texture and UV tests (P06-01, P06-02)."""
import numpy as np
import trimesh

from app.texture.texture_engine import (
    NativeTextureStrategy,
    ProjectionTextureStrategy,
    create_texture_engine,
)
from app.texture.uv import unwrap_uv


def _cube():
    return trimesh.creation.box(extents=[1, 1, 1])


def test_native_texture_with_vertex_colors():
    mesh = _cube()
    colors = [[255, 0, 0, 255]] * len(mesh.vertices)
    mesh.visual = trimesh.visual.ColorVisuals(mesh=mesh, vertex_colors=np.array(colors))
    engine = NativeTextureStrategy()
    result = engine.apply(mesh)
    assert result.has_texture is True
    assert result.texture_type == "vertex_color"
    assert result.has_uv is False


def test_native_texture_no_colors():
    mesh = _cube()
    engine = NativeTextureStrategy()
    result = engine.apply(mesh)
    assert result.has_texture is False
    assert result.texture_type == "none"


def test_create_texture_engine_native():
    engine = create_texture_engine("native")
    assert engine.name == "native"


def test_create_texture_engine_projection():
    engine = create_texture_engine("projection")
    assert engine.name == "projection"


def test_create_texture_engine_unknown():
    import pytest
    with pytest.raises(ValueError):
        create_texture_engine("unknown")


def test_projection_unwraps_uv():
    mesh = _cube()
    engine = ProjectionTextureStrategy()
    result = engine.apply(mesh)
    assert result.has_uv is True
    assert result.texture_type == "none"
    assert result.has_texture is False


def test_unwrap_uv():
    mesh = _cube()
    result = unwrap_uv(mesh)
    assert result.mesh is not None
    assert result.uv.shape[1] == 2
    assert result.vertex_count > 0
    assert result.face_count > 0


def test_unwrap_does_not_mutate():
    mesh = _cube()
    v_before = mesh.vertices.copy()
    f_before = mesh.faces.copy()
    unwrap_uv(mesh)
    np.testing.assert_array_equal(mesh.vertices, v_before)
    np.testing.assert_array_equal(mesh.faces, f_before)


def test_texture_engine_with_raw_mesh():
    from app.adapters.base import RawMesh
    mesh = _cube()
    raw = RawMesh(
        vertices=mesh.vertices.tolist(),
        faces=mesh.faces.tolist(),
        vertex_colors=[[1.0, 0.0, 0.0]] * len(mesh.vertices),
        has_texture=True,
    )
    engine = NativeTextureStrategy()
    result = engine.apply(mesh, raw=raw)
    assert result.has_texture is True
