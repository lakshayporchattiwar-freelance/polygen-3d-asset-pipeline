"""Pipeline errors (P05-01)."""
from __future__ import annotations


class PipelineError(Exception):
    """Base class for pipeline failures."""


class PromptValidationError(PipelineError):
    """Raised when a prompt fails validation."""


class MeshValidationError(PipelineError):
    """Raised when a mesh fails validation (NaN, degenerate, etc.)."""


class MeshCleaningError(PipelineError):
    """Raised when mesh cleaning fails."""


class DecimationError(PipelineError):
    """Raised when QEM decimation fails."""


class ExportError(PipelineError):
    """Raised when GLB export fails."""


class StageError(PipelineError):
    """Raised when a pipeline stage fails unexpectedly."""
