"""GLB export tests (P07-04) — no GPU required."""
import os
import tempfile

import numpy as np
import trimesh

from app.meshops.export_glb import (
    MAX_FILE_SIZE_BYTES,
    compare_before_after,
    export_glb,
    export_glb_with_texture,
)


def _cube():
    return trimesh.creation.box(extents=[1, 1, 1])


def test_export_glb_creates_file(tmp_path):
    mesh = _cube()
    glb_path = tmp_path / "test.glb"
    result = export_glb(mesh, glb_path)
    assert glb_path.exists()
    assert result.file_size_bytes > 0
    assert result.vertex_count == len(mesh.vertices)
    assert result.polygon_count == len(mesh.faces)


def test_export_glb_validates(tmp_path):
    mesh = _cube()
    glb_path = tmp_path / "test.glb"
    result = export_glb(mesh, glb_path)
    assert result.validation_passed is True
    assert result.validation_errors == []


def test_export_glb_reload_counts(tmp_path):
    mesh = _cube()
    glb_path = tmp_path / "test.glb"
    result = export_glb(mesh, glb_path)
    # Reload and check counts match
    reloaded = trimesh.load(str(glb_path))
    if isinstance(reloaded, trimesh.Scene):
        g = list(reloaded.geometry.values())[0]
    else:
        g = reloaded
    assert len(g.vertices) == result.vertex_count
    assert len(g.faces) == result.polygon_count


def test_export_glb_no_nan(tmp_path):
    mesh = _cube()
    glb_path = tmp_path / "test.glb"
    result = export_glb(mesh, glb_path)
    assert result.validation_passed


def test_export_glb_with_vertex_colors(tmp_path):
    mesh = _cube()
    colors = [[255, 0, 0, 255]] * len(mesh.vertices)
    glb_path = tmp_path / "colored.glb"
    result = export_glb_with_texture(mesh, glb_path, vertex_colors=colors)
    assert glb_path.exists()
    assert result.validation_passed


def test_export_glb_size_cap(tmp_path):
    mesh = _cube()
    glb_path = tmp_path / "test.glb"
    result = export_glb(mesh, glb_path)
    assert result.file_size_bytes < MAX_FILE_SIZE_BYTES


def test_compare_before_after():
    before = trimesh.creation.icosphere(subdivisions=4)
    after = before.simplify_quadric_decimation(face_count=100)
    report = compare_before_after(before, after)
    assert report.triangles_before > report.triangles_after
    assert report.vertices_before > report.vertices_after
    assert report.size_reduction_percent > 0


def test_export_glb_normalized(tmp_path):
    mesh = _cube()
    mesh.apply_translation([5, 5, 5])
    glb_path = tmp_path / "normalized.glb"
    result = export_glb(mesh, glb_path, normalize=True)
    # Reload and check bounding box is centered
    reloaded = trimesh.load(str(glb_path))
    if isinstance(reloaded, trimesh.Scene):
        g = list(reloaded.geometry.values())[0]
    else:
        g = reloaded
    center = g.bounds.mean(axis=0)
    # Should be close to origin after normalization
    assert abs(center[0]) < 0.1
    assert abs(center[1]) < 0.1
    assert abs(center[2]) < 0.1


def test_export_does_not_mutate_input(tmp_path):
    mesh = _cube()
    v_before = mesh.vertices.copy()
    f_before = mesh.faces.copy()
    export_glb(mesh, tmp_path / "test.glb")
    np.testing.assert_array_equal(mesh.vertices, v_before)
    np.testing.assert_array_equal(mesh.faces, f_before)
