"""QEM decimation tests (P07-03) — no GPU required."""
import numpy as np
import trimesh

from app.meshops.decimate import (
    TIER_BUDGETS,
    decimate_mesh,
    decimate_to_tier,
)


def _large_sphere():
    return trimesh.creation.icosphere(subdivisions=5)


def test_decimate_reduces_faces():
    mesh = _large_sphere()
    before = len(mesh.faces)
    assert before > 1000
    decimated, stats = decimate_mesh(mesh, target_faces=100)
    assert len(decimated.faces) < before
    assert stats.faces_before == before
    assert stats.faces_after == len(decimated.faces)
    assert stats.faces_after <= 100 * 1.05  # within tolerance


def test_decimate_within_budget():
    mesh = _large_sphere()
    decimated, stats = decimate_to_tier(mesh, tier="standard")
    assert stats.within_budget is True
    assert stats.tier == "standard"
    assert stats.target_faces == TIER_BUDGETS["standard"]


def test_decimate_already_under_budget():
    mesh = trimesh.creation.box(extents=[1, 1, 1])
    before = len(mesh.faces)
    decimated, stats = decimate_mesh(mesh, target_faces=1000)
    assert len(decimated.faces) == before
    assert stats.geometric_error == 0.0
    assert stats.within_budget is True


def test_decimate_no_nan():
    mesh = _large_sphere()
    decimated, stats = decimate_mesh(mesh, target_faces=200)
    assert not np.isnan(decimated.vertices).any()
    assert stats.has_nan is False


def test_decimate_valid_faces():
    mesh = _large_sphere()
    decimated, stats = decimate_mesh(mesh, target_faces=200)
    # All faces should have 3 distinct vertices
    for f in decimated.faces:
        assert len(set(f)) == 3


def test_decimate_geometric_error():
    mesh = _large_sphere()
    decimated, stats = decimate_mesh(mesh, target_faces=500)
    assert stats.geometric_error >= 0.0


def test_decimate_unknown_tier():
    mesh = _large_sphere()
    with __import__("pytest").raises(ValueError):
        decimate_to_tier(mesh, tier="ultra")


def test_decimate_unknown_method():
    mesh = _large_sphere()
    with __import__("pytest").raises(ValueError):
        decimate_mesh(mesh, target_faces=100, method="unknown")


def test_decimate_does_not_mutate():
    mesh = _large_sphere()
    v_before = mesh.vertices.copy()
    f_before = mesh.faces.copy()
    decimate_mesh(mesh, target_faces=100)
    np.testing.assert_array_equal(mesh.vertices, v_before)
    np.testing.assert_array_equal(mesh.faces, f_before)


def test_decimate_open3d_method():
    mesh = _large_sphere()
    decimated, stats = decimate_mesh(mesh, target_faces=200, method="open3d")
    assert stats.method == "open3d_qem"
    assert len(decimated.faces) <= 200 * 1.05


def test_tier_budgets():
    assert TIER_BUDGETS["draft"] == 5000
    assert TIER_BUDGETS["standard"] == 10000
    assert TIER_BUDGETS["high"] == 30000


def test_decimate_floor():
    mesh = _large_sphere()
    # Target very low but floor should prevent over-collapse
    decimated, stats = decimate_mesh(mesh, target_faces=10, floor=50)
    assert len(decimated.faces) >= 50
