"""PBR material tests (P06-03)."""
import numpy as np
import trimesh

from app.texture.material import (
    MaterialConfig,
    build_pbr_material,
    export_with_material,
    validate_texture_image,
)


def _cube():
    return trimesh.creation.box(extents=[1, 1, 1])


def test_build_pbr_material_vertex_colors():
    mesh = _cube()
    colors = [[255, 0, 0, 255]] * len(mesh.vertices)
    mesh.visual = trimesh.visual.ColorVisuals(mesh=mesh, vertex_colors=np.array(colors))
    result = build_pbr_material(mesh)
    assert result.material_applied is True
    assert result.has_vertex_colors is True
    assert result.roughness == 0.5
    assert result.metallic == 0.0


def test_build_pbr_material_no_colors():
    mesh = _cube()
    result = build_pbr_material(mesh)
    assert result.material_applied is True
    assert result.has_vertex_colors is False


def test_build_pbr_material_custom_config():
    mesh = _cube()
    config = MaterialConfig(roughness_factor=0.3, metallic_factor=0.8)
    result = build_pbr_material(mesh, config=config)
    assert result.roughness == 0.3
    assert result.metallic == 0.8


def test_build_pbr_material_does_not_mutate():
    mesh = _cube()
    v_before = mesh.vertices.copy()
    build_pbr_material(mesh)
    np.testing.assert_array_equal(mesh.vertices, v_before)


def test_validate_texture_image_valid():
    img = np.random.randint(0, 255, (64, 64, 3), dtype=np.uint8)
    v = validate_texture_image(img)
    assert v.valid is True
    assert v.width == 64
    assert v.height == 64
    assert v.has_uniform_color is False


def test_validate_texture_image_uniform():
    img = np.full((32, 32, 3), 128, dtype=np.uint8)
    v = validate_texture_image(img)
    assert v.valid is True
    assert v.has_uniform_color is True


def test_validate_texture_image_none():
    v = validate_texture_image(None)
    assert v.valid is False


def test_validate_texture_image_zero_dim():
    img = np.zeros((0, 64, 3), dtype=np.uint8)
    v = validate_texture_image(img)
    assert v.valid is False


def test_export_with_material(tmp_path):
    mesh = _cube()
    colors = [[255, 0, 0, 255]] * len(mesh.vertices)
    mesh.visual = trimesh.visual.ColorVisuals(mesh=mesh, vertex_colors=np.array(colors))
    result = export_with_material(mesh, tmp_path / "mat.glb")
    assert result["validation_passed"] is True
    assert result["file_size_bytes"] > 0
    assert result["has_vertex_colors"] is True


def test_export_with_material_no_colors(tmp_path):
    mesh = _cube()
    result = export_with_material(mesh, tmp_path / "mat2.glb")
    assert result["validation_passed"] is True
    assert result["material_found"] is True
