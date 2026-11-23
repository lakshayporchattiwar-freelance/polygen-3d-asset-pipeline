"""Concrete Shap-E adapter (P04-02).

Model-specific imports (torch, diffusers, trimesh) are performed lazily
inside methods so importing this module never requires a GPU.
"""
from __future__ import annotations

import time
from pathlib import Path
from typing import List, Optional

from app.adapters.base import (
    ModelAdapter,
    ModelInferenceError,
    ModelLoadError,
    ModelOutOfMemoryError,
    RawMesh,
)


class ShapEAdapter:
    name = "shap-e"

    def __init__(self, device: str = "auto") -> None:
        self._device = device
        self._pipe = None
        self._loaded = False

    @property
    def produces_texture(self) -> bool:
        return True  # Shap-E emits vertex colors

    def _resolve_device(self) -> str:
        if self._device != "auto":
            return self._device
        try:
            import torch

            return "cuda" if torch.cuda.is_available() else "cpu"
        except Exception:
            return "cpu"

    def load(self) -> None:
        if self._loaded:
            return
        try:
            import torch
            from diffusers import ShapEPipeline

            device = self._resolve_device()
            self._pipe = ShapEPipeline.from_pretrained(
                "openai/shap-e", torch_dtype=torch.float16
            )
            self._pipe = self._pipe.to(device)
            self._loaded = True
        except Exception as exc:
            self._pipe = None
            self._loaded = False
            raise ModelLoadError(f"Failed to load Shap-E: {exc}") from exc

    def generate(self, prompt: str, quality: str, out_dir: Path) -> RawMesh:
        if not self._loaded or self._pipe is None:
            self.load()

        import torch

        out_dir = Path(out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)

        steps = {"draft": 32, "standard": 64, "high": 128}.get(quality, 64)
        try:
            torch.cuda.reset_peak_memory_stats() if torch.cuda.is_available() else None
            result = self._pipe(
                prompt,
                guidance_scale=15.0,
                num_inference_steps=steps,
                frame_size=256,
                output_type="mesh",
            )
        except RuntimeError as exc:
            msg = str(exc).lower()
            if "out of memory" in msg or "cuda" in msg and "memory" in msg:
                raise ModelOutOfMemoryError(f"Shap-E OOM: {exc}") from exc
            raise ModelInferenceError(f"Shap-E inference failed: {exc}") from exc
        except Exception as exc:
            raise ModelInferenceError(f"Shap-E inference failed: {exc}") from exc

        mesh_out = result.images[0]
        verts = mesh_out.verts.detach().cpu().tolist()
        faces = mesh_out.faces.detach().cpu().tolist()

        vertex_colors = None
        vc = getattr(mesh_out, "vertex_channels", None)
        if vc and hasattr(vc, "items"):
            r = vc.get("R")
            g = vc.get("G")
            b = vc.get("B")
            if r is not None and g is not None and b is not None:
                vertex_colors = [
                    [float(rr), float(gg), float(bb)]
                    for rr, gg, bb in zip(r.tolist(), g.tolist(), b.tolist())
                ]

        has_texture = vertex_colors is not None
        return RawMesh(
            vertices=verts,
            faces=faces,
            vertex_colors=vertex_colors,
            has_texture=has_texture,
            metadata={"model": self.name, "quality": quality, "steps": steps},
        )

    def unload(self) -> None:
        try:
            if self._pipe is not None:
                del self._pipe
            self._pipe = None
            self._loaded = False
            try:
                import torch

                if torch.cuda.is_available():
                    torch.cuda.empty_cache()
            except Exception:
                pass
        except Exception:
            self._pipe = None
            self._loaded = False
