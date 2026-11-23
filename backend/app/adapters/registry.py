"""Adapter registry: select a model adapter by configuration name (P04-02)."""
from __future__ import annotations

from typing import Callable, Dict, List

from app.adapters.base import ModelAdapter
from app.adapters.stub import StubAdapter


_REGISTRY: Dict[str, Callable[[], ModelAdapter]] = {}


def register(name: str, factory: Callable[[], ModelAdapter]) -> None:
    _REGISTRY[name.lower()] = factory


def create_adapter(name: str) -> ModelAdapter:
    key = (name or "").strip().lower()
    if key not in _REGISTRY:
        raise ValueError(
            f"Unknown model adapter '{name}'. Available: {sorted(_REGISTRY)}"
        )
    return _REGISTRY[key]()


def available_adapters() -> List[str]:
    return sorted(_REGISTRY)


def _register_builtins() -> None:
    register("stub", lambda: StubAdapter(name="stub", produces_texture=False))
    register("stub-textured", lambda: StubAdapter(name="stub-textured", produces_texture=True))

    def _shap_e_factory():
        from app.adapters.shap_e import ShapEAdapter

        return ShapEAdapter()

    register("shap-e", _shap_e_factory)


_register_builtins()
