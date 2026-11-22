"""Adapter tests (P04-02) — run without a GPU."""
from pathlib import Path

import pytest

from app.adapters import (
    ModelAdapter,
    RawMesh,
    available_adapters,
    create_adapter,
)
from app.adapters.stub import StubAdapter


def test_stub_adapter_generates_mesh(tmp_path: Path):
    adapter = StubAdapter(produces_texture=True)
    adapter.load()
    assert adapter.loaded is True

    mesh = adapter.generate("a chair", "standard", tmp_path)
    assert isinstance(mesh, RawMesh)
    assert mesh.vertex_count == 3
    assert mesh.face_count == 1
    assert mesh.has_texture is True
    assert mesh.vertex_colors is not None
    assert len(mesh.vertex_colors) == 3

    adapter.unload()
    assert adapter.loaded is False
    assert adapter.unloaded is True


def test_stub_adapter_no_texture(tmp_path: Path):
    adapter = StubAdapter(produces_texture=False)
    mesh = adapter.generate("a chair", "standard", tmp_path)
    assert mesh.has_texture is False
    assert mesh.vertex_colors is None


def test_registry_lists_builtins():
    names = available_adapters()
    assert "stub" in names
    assert "stub-textured" in names
    assert "shap-e" in names


def test_registry_creates_stub():
    adapter = create_adapter("stub")
    assert isinstance(adapter, StubAdapter)
    assert adapter.name == "stub"


def test_registry_unknown_fails_fast():
    with pytest.raises(ValueError, match="Unknown model adapter"):
        create_adapter("nonexistent-model-xyz")


def test_registry_case_insensitive():
    a1 = create_adapter("STUB")
    a2 = create_adapter("Stub")
    assert a1.name == a2.name == "stub"


def test_stub_satisfies_protocol():
    adapter = StubAdapter()
    assert isinstance(adapter, ModelAdapter)


def test_raw_mesh_counts():
    mesh = RawMesh(vertices=[[0, 0, 0], [1, 0, 0]], faces=[[0, 1, 0]])
    assert mesh.vertex_count == 2
    assert mesh.face_count == 1


def test_model_switch_via_config_only():
    """Switching model requires only a name change — no pipeline code change."""
    a_stub = create_adapter("stub")
    a_textured = create_adapter("stub-textured")
    assert a_stub.name != a_textured.name
    assert a_stub.produces_texture is False
    assert a_textured.produces_texture is True
