"""Mesh validation tests (P07-01) — no GPU required."""
import numpy as np
import trimesh

from app.meshops.validate import inspect_mesh, load_mesh, validate_mesh


def _cube():
    return trimesh.creation.box(extents=[1, 1, 1])


def test_valid_cube():
    mesh = _cube()
    original_verts = len(mesh.vertices)
    original_faces = len(mesh.faces)
    report = inspect_mesh(mesh)
    assert report.vertices == original_verts
    assert report.faces == original_faces
    assert report.has_nan is False
    assert report.has_inf is False
    assert report.degenerate_faces == 0
    assert report.duplicate_faces == 0
    assert report.is_watertight is True
    assert report.status.value in ("pass", "warn")
    # Input not mutated
    assert len(mesh.vertices) == original_verts
    assert len(mesh.faces) == original_faces


def test_nan_vertex():
    mesh = _cube()
    mesh.vertices[0] = [float("nan"), 0, 0]
    report = inspect_mesh(mesh)
    assert report.has_nan is True
    assert report.status == "fail"
    codes = [i.code for i in report.issues]
    assert "NAN_VERTICES" in codes


def test_inf_vertex():
    mesh = _cube()
    mesh.vertices[0] = [float("inf"), 0, 0]
    report = inspect_mesh(mesh)
    assert report.has_inf is True
    assert report.status == "fail"


def test_degenerate_face():
    mesh = _cube()
    # Add a degenerate face (duplicate vertex index)
    mesh.faces = np.append(mesh.faces, [[0, 0, 1]], axis=0)
    report = inspect_mesh(mesh)
    assert report.degenerate_faces >= 1
    codes = [i.code for i in report.issues]
    assert "DEGENERATE_FACES" in codes


def test_two_components():
    mesh1 = trimesh.creation.box(extents=[1, 1, 1])
    mesh2 = trimesh.creation.box(extents=[1, 1, 1])
    mesh2.apply_translation([5, 0, 0])
    combined = trimesh.util.concatenate([mesh1, mesh2])
    report = inspect_mesh(combined)
    assert report.connected_components == 2
    assert report.vertices == len(mesh1.vertices) + len(mesh2.vertices)


def test_empty_mesh():
    mesh = trimesh.Trimesh(vertices=[], faces=[])
    report = inspect_mesh(mesh)
    assert report.vertices == 0
    assert report.faces == 0


def test_bounding_box():
    mesh = _cube()
    report = inspect_mesh(mesh)
    assert report.bounding_box is not None
    assert len(report.bounding_box.size) == 3
    # Cube extents are 1x1x1, so size should be ~1
    for s in report.bounding_box.size:
        assert abs(s - 1.0) < 1e-6


def test_has_normals():
    mesh = _cube()
    report = inspect_mesh(mesh)
    assert report.has_normals is True


def test_validate_mesh_wrapper():
    mesh = _cube()
    report = validate_mesh(mesh)
    assert report.status.value in ("pass", "warn", "fail")


def test_inspect_does_not_mutate():
    mesh = _cube()
    v_before = mesh.vertices.copy()
    f_before = mesh.faces.copy()
    inspect_mesh(mesh)
    np.testing.assert_array_equal(mesh.vertices, v_before)
    np.testing.assert_array_equal(mesh.faces, f_before)
