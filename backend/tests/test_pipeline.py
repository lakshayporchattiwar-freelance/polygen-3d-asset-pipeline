"""Pipeline tests (P05-01) — run without a GPU using StubAdapter."""
from pathlib import Path

import pytest

from app.adapters.stub import StubAdapter
from app.pipeline import (
    PipelineOrchestrator,
    PromptValidationError,
    validate_prompt,
    validate_quality,
)
from app.pipeline.stages import STAGE_PROGRESS


def test_validate_prompt_valid():
    assert validate_prompt("  A wooden chair  ") == "A wooden chair"
    assert validate_prompt("A" * 10) == "A" * 10


def test_validate_prompt_too_short():
    with pytest.raises(PromptValidationError):
        validate_prompt("short")


def test_validate_prompt_too_long():
    with pytest.raises(PromptValidationError):
        validate_prompt("A" * 501)


def test_validate_prompt_empty():
    with pytest.raises(PromptValidationError):
        validate_prompt("")


def test_validate_prompt_control_chars():
    result = validate_prompt("A wooden\tchair\nhere")
    assert "\t" not in result
    assert "\n" not in result


def test_validate_quality():
    assert validate_quality("draft") == "draft"
    assert validate_quality("STANDARD") == "standard"
    assert validate_quality("") == "standard"
    with pytest.raises(PromptValidationError):
        validate_quality("ultra")


def test_pipeline_runs_with_stub(tmp_path: Path):
    adapter = StubAdapter(produces_texture=False)
    progress_calls = []

    def cb(p, m):
        progress_calls.append((p, m))

    orch = PipelineOrchestrator(adapter, progress_callback=cb)
    glb_path = orch.run("A wooden chair here", "standard", job_id="test-job-1")

    assert glb_path.exists()
    assert adapter.loaded is False  # unloaded after? No, unload not called in run()
    # Progress should have been reported
    assert len(progress_calls) > 0
    # First progress should be 0, last should be 100
    assert progress_calls[0][0] == 0
    assert progress_calls[-1][0] == 100
    # Adapter should have been called
    assert len(adapter.generate_calls) == 1


def test_invalid_prompt_never_reaches_gpu(tmp_path: Path):
    adapter = StubAdapter(produces_texture=False)
    orch = PipelineOrchestrator(adapter)
    with pytest.raises(PromptValidationError):
        orch.run("short", "standard", job_id="test-job-2")
    # GPU (adapter.generate) should never have been called
    assert len(adapter.generate_calls) == 0


def test_stage_progress_ranges():
    assert STAGE_PROGRESS["validate_prompt"] == (0, 5)
    assert STAGE_PROGRESS["generate"] == (5, 40)
    assert STAGE_PROGRESS["export_glb"] == (75, 90)


def test_pipeline_error_propagation(tmp_path: Path):
    """A failing adapter propagates a typed error."""
    from unittest.mock import MagicMock

    adapter = StubAdapter(produces_texture=False)

    def failing_generate(prompt, quality, out_dir):
        raise RuntimeError("GPU exploded")

    adapter.generate = failing_generate
    orch = PipelineOrchestrator(adapter)
    with pytest.raises(Exception):
        orch.run("A wooden chair here", "standard", job_id="test-job-3")

# ---------------------------------------------------------------------------
# Vertex-color preservation regression tests
# ---------------------------------------------------------------------------

def _make_colored_raw_mesh():
    """Create a mesh with distinct per-vertex RGBA colors."""
    import numpy as np
    import trimesh

    from app.adapters.base import RawMesh

    tm = trimesh.creation.icosphere(subdivisions=5, radius=1.0)

    colors = np.zeros((len(tm.vertices), 4), dtype=np.uint8)

    for i, vertex in enumerate(tm.vertices):
        colors[i] = [
            int((vertex[0] + 1.0) * 127.5),
            int((vertex[1] + 1.0) * 127.5),
            int((vertex[2] + 1.0) * 127.5),
            255,
        ]

    return RawMesh(
        vertices=tm.vertices.tolist(),
        faces=tm.faces.tolist(),
        vertex_colors=colors.tolist(),
        has_texture=True,
        metadata={"model": "shap-e"},
    )


def test_clean_stage_preserves_vertex_colors():
    from app.pipeline.stages import clean_mesh_stage

    raw = _make_colored_raw_mesh()
    cleaned = clean_mesh_stage(raw)

    assert cleaned.vertex_colors is not None
    assert len(cleaned.vertex_colors) == len(cleaned.vertices)
    assert cleaned.has_texture is True


def test_decimate_stage_preserves_vertex_colors():
    from app.pipeline.stages import decimate_stage

    raw = _make_colored_raw_mesh()
    decimated = decimate_stage(raw, "draft")

    assert len(decimated.faces) < len(raw.faces)
    assert decimated.vertex_colors is not None
    assert len(decimated.vertex_colors) == len(decimated.vertices)
    assert decimated.has_texture is True


def test_native_texture_stage_preserves_vertex_colors():
    from app.pipeline.stages import texture_stage

    raw = _make_colored_raw_mesh()
    textured = texture_stage(raw, adapter_produces_texture=True)

    assert textured.vertex_colors is not None
    assert len(textured.vertex_colors) == len(textured.vertices)
    assert textured.has_texture is True
    assert textured.metadata["texture"]["strategy"] == "vertex_color"


def test_export_stage_preserves_vertex_colors_in_glb(tmp_path):
    import numpy as np
    import trimesh

    from app.pipeline.stages import export_glb_stage

    raw = _make_colored_raw_mesh()
    output_path = export_glb_stage(raw, tmp_path)

    assert output_path.exists()
    assert output_path.stat().st_size > 0

    loaded = trimesh.load(output_path, force="mesh")
    colors = np.asarray(loaded.visual.vertex_colors)

    assert len(colors) == len(loaded.vertices)
    assert np.unique(colors[:, :3], axis=0).shape[0] > 1



def test_full_pipeline_preserves_shap_e_vertex_colors(tmp_path, monkeypatch):
    """Verify vertex colors survive every stage of the complete pipeline."""
    import numpy as np
    import trimesh

    from pathlib import Path
    from app.adapters.base import RawMesh
    from app.pipeline.orchestrator import PipelineOrchestrator

    class ColoredMeshAdapter:
        name = "colored-test"

        @property
        def produces_texture(self):
            return True

        def load(self):
            pass

        def unload(self):
            pass

        def generate(self, prompt, quality, out_dir):
            tm = trimesh.creation.icosphere(subdivisions=5, radius=1.0)

            colors = np.zeros((len(tm.vertices), 4), dtype=np.uint8)
            for i, vertex in enumerate(tm.vertices):
                colors[i] = [
                    int((vertex[0] + 1.0) * 127.5),
                    int((vertex[1] + 1.0) * 127.5),
                    int((vertex[2] + 1.0) * 127.5),
                    255,
                ]

            return RawMesh(
                vertices=tm.vertices.tolist(),
                faces=tm.faces.tolist(),
                vertex_colors=colors.tolist(),
                has_texture=True,
                metadata={"model": "shap-e"},
            )

    adapter = ColoredMeshAdapter()
    orch = PipelineOrchestrator(adapter)

    # Keep the test output inside pytest's temporary directory.
    monkeypatch.setattr(
        "app.pipeline.orchestrator.create_job_temp_dir",
        lambda job_id: tmp_path / job_id,
    )

    glb_path, final_mesh = orch.run(
        "A colorful test sphere",
        "draft",
        job_id="colored-pipeline-test",
        return_mesh=True,
    )

    assert glb_path.is_file()
    assert glb_path.stat().st_size > 0

    assert final_mesh.vertex_colors is not None
    assert len(final_mesh.vertex_colors) == len(final_mesh.vertices)
    assert final_mesh.has_texture is True

    loaded = trimesh.load(glb_path, force="mesh")
    exported_colors = np.asarray(loaded.visual.vertex_colors)

    assert len(exported_colors) == len(loaded.vertices)
    assert np.unique(exported_colors[:, :3], axis=0).shape[0] > 1



def test_real_shap_e_full_pipeline_preserves_vertex_colors(tmp_path):
    """Run actual Shap-E CPU inference through the complete GLB pipeline."""
    import numpy as np
    import trimesh

    from app.adapters.shap_e import ShapEAdapter
    from app.pipeline.orchestrator import PipelineOrchestrator

    adapter = ShapEAdapter(device="cpu")
    orch = PipelineOrchestrator(adapter)

    try:
        glb_path, final_mesh = orch.run(
            "A medieval sword with a glowing blue gemstone on its handle",
            "draft",
            job_id="real-shap-e-integration",
            return_mesh=True,
        )

        assert glb_path.is_file()
        assert glb_path.stat().st_size > 0

        assert len(final_mesh.vertices) >= 3
        assert len(final_mesh.faces) > 0
        assert final_mesh.vertex_colors is not None
        assert len(final_mesh.vertex_colors) == len(final_mesh.vertices)

        loaded = trimesh.load(glb_path, force="mesh")
        colors = np.asarray(loaded.visual.vertex_colors)

        assert len(colors) == len(loaded.vertices)
        assert np.unique(colors[:, :3], axis=0).shape[0] > 1

        print("Real Shap-E pipeline integration: SUCCESS")
        print("GLB size:", glb_path.stat().st_size, "bytes")
        print("Vertices:", len(final_mesh.vertices))
        print("Faces:", len(final_mesh.faces))
        print("Distinct exported colors:", np.unique(colors[:, :3], axis=0).shape[0])

    finally:
        orch.cleanup()

