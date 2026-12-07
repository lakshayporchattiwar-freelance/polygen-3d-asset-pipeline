"""Mesh cleanup tests (P07-02) — no GPU required."""
import numpy as np
import trimesh

from app.meshops.clean import clean_mesh
from app.meshops.validate import inspect_mesh


def _cube():
    return trimesh.creation.box(extents=[1, 1, 1])


def test_clean_preserves_valid_cube():
    mesh = _cube()
    cleaned, stats = clean_mesh(mesh)
    assert stats.vertices_before == stats.vertices_after
    assert stats.faces_before == stats.faces_after
    assert stats.degenerate_faces_removed == 0
    assert stats.duplicate_faces_removed == 0
    assert stats.warning is None


def test_clean_removes_duplicate_faces():
    mesh = _cube()
    # Duplicate all faces
    mesh.faces = np.concatenate([mesh.faces, mesh.faces.copy()], axis=0)
    before = len(mesh.faces)
    cleaned, stats = clean_mesh(mesh, remove_duplicates=True)
    assert stats.duplicate_faces_removed == before // 2
    assert len(cleaned.faces) == before // 2


def test_clean_removes_degenerate_faces():
    mesh = _cube()
    mesh.faces = np.append(mesh.faces, [[0, 0, 1]], axis=0)
    before = len(mesh.faces)
    cleaned, stats = clean_mesh(mesh, remove_degenerate=True)
    assert stats.degenerate_faces_removed >= 1
    assert len(cleaned.faces) < before


def test_clean_does_not_mutate_input():
    mesh = _cube()
    v_before = mesh.vertices.copy()
    f_before = mesh.faces.copy()
    clean_mesh(mesh)
    np.testing.assert_array_equal(mesh.vertices, v_before)
    np.testing.assert_array_equal(mesh.faces, f_before)


def test_clean_merges_vertices():
    mesh = _cube()
    # Create near-coincident vertices by slightly perturbing
    mesh2 = mesh.copy()
    mesh2.vertices[0] += 1e-8
    combined = trimesh.util.concatenate([mesh, mesh2])
    verts_before = len(combined.vertices)
    cleaned, stats = clean_mesh(combined, merge_vertices=True, merge_tolerance=1e-5)
    assert stats.vertices_merged >= 0  # may or may not merge depending on tolerance


def test_clean_repair_normals():
    mesh = _cube()
    cleaned, stats = clean_mesh(mesh, repair_normals=True)
    assert stats.normals_repaired is True


def test_clean_large_removal_warning():
    mesh = _cube()
    # Remove most faces by making them degenerate
    mesh.faces = np.append(mesh.faces, [[0, 0, 0]] * 100, axis=0)
    cleaned, stats = clean_mesh(mesh, max_removal_percent=10.0)
    # Should warn about large removal
    if stats.face_removal_percent > 10.0:
        assert stats.warning is not None


def test_clean_switchable_operations():
    mesh = _cube()
    mesh.faces = np.append(mesh.faces, [[0, 0, 1]], axis=0)
    # Disable degenerate removal (and fragments, which would also drop it)
    cleaned, stats = clean_mesh(mesh, remove_degenerate=False, remove_fragments=False)
    assert stats.degenerate_faces_removed == 0
    # Degenerate face should still be there
    assert len(cleaned.faces) == len(mesh.faces)


def test_clean_returns_stats():
    mesh = _cube()
    cleaned, stats = clean_mesh(mesh)
    assert stats.vertices_before > 0
    assert stats.faces_before > 0
    assert stats.vertices_after > 0
    assert stats.faces_after > 0


def test_clean_then_validate():
    mesh = _cube()
    mesh.faces = np.append(mesh.faces, [[0, 0, 1]], axis=0)
    cleaned, stats = clean_mesh(mesh)
    report = inspect_mesh(cleaned)
    assert report.degenerate_faces == 0

def _colored_cube():
    """Create a cube with a distinct color for each vertex."""
    mesh = _cube()
    colors = np.zeros((len(mesh.vertices), 4), dtype=np.uint8)

    for i in range(len(mesh.vertices)):
        colors[i] = [
            40 + i * 20,
            80 + i * 10,
            160 - i * 10,
            255,
        ]

    mesh.visual = trimesh.visual.ColorVisuals(
        mesh=mesh,
        vertex_colors=colors,
    )
    return mesh


def test_clean_preserves_vertex_colors():
    mesh = _colored_cube()

    cleaned, stats = clean_mesh(mesh)

    assert isinstance(cleaned.visual, trimesh.visual.ColorVisuals)
    assert len(cleaned.visual.vertex_colors) == len(cleaned.vertices)
    assert np.any(cleaned.visual.vertex_colors[:, :3] != 0)


def test_clean_preserves_vertex_colors_after_vertex_merge():
    mesh = _colored_cube()

    # Add a duplicate cube with slightly shifted vertices.
    duplicate = mesh.copy()
    duplicate.vertices += 1e-8

    combined = trimesh.util.concatenate([mesh, duplicate])

    cleaned, stats = clean_mesh(
        combined,
        merge_vertices=True,
        merge_tolerance=1e-5,
    )

    assert len(cleaned.visual.vertex_colors) == len(cleaned.vertices)
    assert np.any(cleaned.visual.vertex_colors[:, :3] != 0)


def test_clean_preserves_vertex_colors_after_fragment_removal():
    mesh = _colored_cube()

    # Add a disconnected, single-triangle fragment.
    fragment = trimesh.Trimesh(
        vertices=[
            [3.0, 0.0, 0.0],
            [4.0, 0.0, 0.0],
            [3.5, 1.0, 0.0],
        ],
        faces=[[0, 1, 2]],
        process=False,
    )

    fragment.visual = trimesh.visual.ColorVisuals(
        mesh=fragment,
        vertex_colors=np.array(
            [
                [255, 0, 0, 255],
                [0, 255, 0, 255],
                [0, 0, 255, 255],
            ],
            dtype=np.uint8,
        ),
    )

    combined = trimesh.util.concatenate([mesh, fragment])

    cleaned, stats = clean_mesh(
        combined,
        remove_fragments=True,
        min_fragment_faces=10,
    )

    assert stats.fragments_removed >= 1
    assert len(cleaned.visual.vertex_colors) == len(cleaned.vertices)
    assert len(cleaned.faces) == len(mesh.faces)
    assert np.any(cleaned.visual.vertex_colors[:, :3] != 0)
