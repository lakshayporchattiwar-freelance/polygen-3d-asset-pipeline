"""Model adapter interface and shared types for PolyGen (P04-02).

Heavy model imports must NOT happen at module import time so the backend
can start and run tests without a GPU.
"""
from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from pathlib import Path
from typing import List, Optional, Protocol, runtime_checkable


@dataclass
class RawMesh:
    """Framework-agnostic result of a model generation call."""
    vertices: List[List[float]]
    faces: List[List[int]]
    vertex_colors: Optional[List[List[float]]] = None
    has_texture: bool = False
    metadata: dict = field(default_factory=dict)

    @property
    def vertex_count(self) -> int:
        return len(self.vertices)

    @property
    def face_count(self) -> int:
        return len(self.faces)


class ModelError(Exception):
    """Base class for model-related failures."""


class ModelLoadError(ModelError):
    """Raised when model weights cannot be loaded."""


class ModelInferenceError(ModelError):
    """Raised when generation fails at inference time."""


class ModelOutOfMemoryError(ModelInferenceError):
    """Raised when the GPU runs out of memory during inference."""


@runtime_checkable
class ModelAdapter(Protocol):
    name: str

    def load(self) -> None:
        """Load weights onto the GPU (or CPU fallback)."""
        ...

    def generate(self, prompt: str, quality: str, out_dir: Path) -> RawMesh:
        """Generate a raw mesh for the given prompt."""
        ...

    def unload(self) -> None:
        """Release VRAM / model resources."""
        ...

    @property
    def produces_texture(self) -> bool:
        """Whether the adapter produces textured (vertex-colored) meshes."""
        ...
