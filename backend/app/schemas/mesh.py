"""Mesh report schema (P07-01)."""
from __future__ import annotations

from enum import Enum
from typing import List, Optional

from pydantic import BaseModel


class IssueLevel(str, Enum):
    pass_level = "pass"
    warn = "warn"
    fail = "fail"


class MeshIssue(BaseModel):
    level: IssueLevel
    code: str
    message: str


class BoundingBox(BaseModel):
    min: List[float]
    max: List[float]
    size: List[float]


class MeshReport(BaseModel):
    vertices: int
    faces: int
    bounding_box: Optional[BoundingBox] = None
    is_watertight: bool = False
    is_manifold: bool = False
    degenerate_faces: int = 0
    duplicate_faces: int = 0
    has_nan: bool = False
    has_inf: bool = False
    connected_components: int = 0
    has_normals: bool = False
    has_uv: bool = False
    merged_geometries: int = 1
    issues: List[MeshIssue] = []
    status: IssueLevel = IssueLevel.pass_level
