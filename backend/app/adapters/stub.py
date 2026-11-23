"""Stub adapter for testing without a GPU (P04-02)."""
from __future__ import annotations

from pathlib import Path
from typing import List

from app.adapters.base import ModelAdapter, RawMesh


class StubAdapter:
    def __init__(self, name: str = "stub", produces_texture: bool = False) -> None:
        self.name = name
        self._produces_texture = produces_texture
        self.loaded = False
        self.unloaded = False
        self.generate_calls: List[tuple] = []

    @property
    def produces_texture(self) -> bool:
        return self._produces_texture

    def load(self) -> None:
        self.loaded = True

    def generate(self, prompt: str, quality: str, out_dir: Path) -> RawMesh:
        self.generate_calls.append((prompt, quality, str(out_dir)))
        verts = [[0.0, 0.0, 0.0], [1.0, 0.0, 0.0], [0.0, 1.0, 0.0]]
        faces = [[0, 1, 2]]
        colors = [[1.0, 0.0, 0.0]] * 3 if self._produces_texture else None
        return RawMesh(
            vertices=verts,
            faces=faces,
            vertex_colors=colors,
            has_texture=self._produces_texture,
            metadata={"model": self.name, "quality": quality},
        )

    def unload(self) -> None:
        self.unloaded = True
        self.loaded = False
