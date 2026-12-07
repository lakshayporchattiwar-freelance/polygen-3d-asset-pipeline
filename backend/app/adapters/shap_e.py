
"""Concrete Shap-E adapter (P04-02).

Model-specific imports are lazy so importing this module does not
require loading model weights or initializing a GPU.
"""
from __future__ import annotations

import math
from collections.abc import Mapping
from pathlib import Path

from app.adapters.base import (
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
        return True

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

            # float16 is appropriate for supported CUDA inference.
            # CPU inference uses float32 for compatibility.
            dtype = (
                torch.float16
                if device.startswith("cuda")
                else torch.float32
            )

            self._pipe = ShapEPipeline.from_pretrained(
                "openai/shap-e",
                torch_dtype=dtype,
            )

            self._pipe = self._pipe.to(device)
            self._loaded = True

        except Exception as exc:
            self._pipe = None
            self._loaded = False
            raise ModelLoadError(
                f"Failed to load Shap-E: {exc}"
            ) from exc

    @staticmethod
    def _to_list(value):
        """Convert tensors or array-like values into Python lists."""
        if hasattr(value, "detach"):
            value = value.detach().cpu()

        if hasattr(value, "tolist"):
            return value.tolist()

        return list(value)

    def generate(
        self,
        prompt: str,
        quality: str,
        out_dir: Path,
    ) -> RawMesh:
        if not self._loaded or self._pipe is None:
            self.load()

        import torch

        out_dir = Path(out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)

        steps = {
            "draft": 32,
            "standard": 64,
            "high": 128,
        }.get(quality, 64)

        try:
            if torch.cuda.is_available():
                torch.cuda.reset_peak_memory_stats()

            with torch.inference_mode():
                result = self._pipe(
                    prompt,
                    guidance_scale=15.0,
                    num_inference_steps=steps,
                    frame_size=256,
                    output_type="mesh",
                )

        except RuntimeError as exc:
            message = str(exc).lower()

            if (
                "out of memory" in message
                or ("cuda" in message and "memory" in message)
            ):
                raise ModelOutOfMemoryError(
                    f"Shap-E ran out of memory: {exc}"
                ) from exc

            raise ModelInferenceError(
                f"Shap-E inference failed: {exc}"
            ) from exc

        except Exception as exc:
            raise ModelInferenceError(
                f"Shap-E inference failed: {exc}"
            ) from exc

        try:
            images = getattr(result, "images", None)

            if not images:
                raise ValueError(
                    "Shap-E returned no mesh output."
                )

            mesh_out = images[0]

            if not hasattr(mesh_out, "verts") or not hasattr(
                mesh_out, "faces"
            ):
                raise ValueError(
                    "Shap-E output does not contain vertices and faces."
                )

            vertices = self._to_list(mesh_out.verts)
            faces = self._to_list(mesh_out.faces)

            if len(vertices) < 3:
                raise ValueError(
                    "Generated mesh contains fewer than three vertices."
                )

            if not faces:
                raise ValueError(
                    "Generated mesh contains no faces."
                )

            for vertex in vertices:
                if len(vertex) < 3 or not all(
                    math.isfinite(float(value))
                    for value in vertex[:3]
                ):
                    raise ValueError(
                        "Generated mesh contains invalid vertex coordinates."
                    )

            for face in faces:
                if len(face) < 3:
                    raise ValueError(
                        "Generated mesh contains an invalid face."
                    )

                if any(
                    int(index) < 0 or int(index) >= len(vertices)
                    for index in face
                ):
                    raise ValueError(
                        "Generated mesh contains an invalid face index."
                    )

            vertex_colors = None
            channels = getattr(mesh_out, "vertex_channels", None)

            if isinstance(channels, Mapping):
                red = channels.get("R")
                green = channels.get("G")
                blue = channels.get("B")

                if (
                    red is not None
                    and green is not None
                    and blue is not None
                ):
                    red = self._to_list(red)
                    green = self._to_list(green)
                    blue = self._to_list(blue)

                    if (
                        len(red) == len(vertices)
                        and len(green) == len(vertices)
                        and len(blue) == len(vertices)
                    ):
                        vertex_colors = [
                            [
                                float(r),
                                float(g),
                                float(b),
                            ]
                            for r, g, b in zip(red, green, blue)
                        ]

            return RawMesh(
                vertices=vertices,
                faces=faces,
                vertex_colors=vertex_colors,
                has_texture=vertex_colors is not None,
                metadata={
                    "model": self.name,
                    "quality": quality,
                    "steps": steps,
                    "device": self._resolve_device(),
                },
            )

        except Exception as exc:
            raise ModelInferenceError(
                f"Could not extract a valid Shap-E mesh: {exc}"
            ) from exc

    def unload(self) -> None:
        self._pipe = None
        self._loaded = False

        try:
            import torch

            if torch.cuda.is_available():
                torch.cuda.empty_cache()
        except Exception:
            pass
