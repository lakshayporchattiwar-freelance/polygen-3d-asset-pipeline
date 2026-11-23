#!/usr/bin/env python3
"""
UV Unwrapping Script for PolyGen (Week 2 requirement).

Usage:
    python uv_unwrap.py input.obj output.obj [--texture-size 1024]

Loads a mesh, validates geometry, performs UV unwrapping via xatlas,
and exports the processed mesh with UV coordinates.

Dependencies:
    pip install trimesh xatlas numpy
"""
import argparse
import os
import sys

import numpy as np
import trimesh
import xatlas


def validate_mesh(mesh: trimesh.Trimesh) -> dict:
    """Validate mesh geometry and return a report."""
    report = {
        "vertices": len(mesh.vertices),
        "faces": len(mesh.faces),
        "watertight": bool(mesh.is_watertight),
        "has_nan": bool(__import__("numpy").isnan(mesh.vertices).any()) if len(mesh.vertices) > 0 else False,
        "has_inf": bool(__import__("numpy").isinf(mesh.vertices).any()) if len(mesh.vertices) > 0 else False,
        "degenerate_faces": 0,
        "connected_components": 1,
    }

    # Count degenerate faces
    degenerate = 0
    for f in mesh.faces:
        v0, v1, v2 = mesh.vertices[f[0]], mesh.vertices[f[1]], mesh.vertices[f[2]]
        cross = np.cross(v1 - v0, v2 - v0)
        if np.linalg.norm(cross) < 1e-12:
            degenerate += 1
    report["degenerate_faces"] = degenerate

    # Connected components
    try:
        components = mesh.split(only_watertight=False)
        report["connected_components"] = len(components) if isinstance(components, list) else 1
    except Exception:
        report["connected_components"] = 1

    return report


def unwrap_mesh(input_path: str, output_path: str, texture_size: int = 1024) -> dict:
    """Load, validate, UV-unwrap, and export a mesh."""
    print(f"Loading mesh: {input_path}")
    mesh = trimesh.load(input_path, force="mesh")

    if isinstance(mesh, trimesh.Scene):
        meshes = [g for g in mesh.geometry.values() if isinstance(g, trimesh.Trimesh)]
        if not meshes:
            raise ValueError("No mesh geometry found in file.")
        mesh = trimesh.util.concatenate(meshes)
        print(f"  Merged {len(meshes)} geometries")

    print(f"  Vertices: {len(mesh.vertices)}, Faces: {len(mesh.faces)}")

    # Validate
    report = validate_mesh(mesh)
    print(f"  Watertight: {report['watertight']}")
    print(f"  NaN: {report['has_nan']}, Inf: {report['has_inf']}")
    print(f"  Degenerate faces: {report['degenerate_faces']}")
    print(f"  Connected components: {report['connected_components']}")

    if report["has_nan"] or report["has_inf"]:
        print("  WARNING: Mesh contains NaN or Inf vertices. Cleaning...")
        mesh.vertices = np.nan_to_num(mesh.vertices, nan=0.0, posinf=0.0, neginf=0.0)

    # Remove degenerate faces
    if report["degenerate_faces"] > 0:
        degenerate_mask = np.zeros(len(mesh.faces), dtype=bool)
        for i, f in enumerate(mesh.faces):
            v0, v1, v2 = mesh.vertices[f[0]], mesh.vertices[f[1]], mesh.vertices[f[2]]
            cross = np.cross(v1 - v0, v2 - v0)
            if np.linalg.norm(cross) < 1e-12:
                degenerate_mask[i] = True
        mesh.update_faces(~degenerate_mask)
        mesh.remove_unreferenced_vertices()
        print(f"  Removed {report['degenerate_faces']} degenerate faces")

    # UV unwrap using xatlas
    print("  Unwrapping UVs with xatlas...")
    vmapping, indices, uvs = xatlas.parametrize(mesh.vertices, mesh.faces)

    new_vertices = mesh.vertices[vmapping]
    new_faces = indices

    unwrapped = trimesh.Trimesh(
        vertices=new_vertices,
        faces=new_faces,
        process=False,
    )
    unwrapped.visual = trimesh.visual.TextureVisuals(uv=uvs)

    print(f"  Unwrapped: {len(unwrapped.vertices)} verts, {len(unwrapped.faces)} faces")
    print(f"  UV range: [{uvs.min(axis=0)}, {uvs.max(axis=0)}]")

    # Note: vertex colors from Shap-E are preserved in source mesh.
    # UV coordinates take priority for texture mapping (Week 2 requirement).
    if mesh.visual is not None and hasattr(mesh.visual, "vertex_colors") and mesh.visual.vertex_colors is not None:
        print("  Note: original mesh had vertex colors (UVs added, colors in source)")

    # Export
    out_dir = os.path.dirname(output_path)
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    unwrapped.export(output_path)
    print(f"  Exported to: {output_path}")

    # Verify
    reloaded = trimesh.load(output_path)
    if isinstance(reloaded, trimesh.Scene):
        geos = list(reloaded.geometry.values())
        reloaded = geos[0] if geos else None
    if reloaded is not None:
        has_uv = reloaded.visual is not None and hasattr(reloaded.visual, "uv") and reloaded.visual.uv is not None
        print(f"  Verification: {len(reloaded.vertices)} verts, {len(reloaded.faces)} faces, has_uv={has_uv}")
    else:
        print("  WARNING: Could not reload exported mesh")

    return {
        "input": input_path,
        "output": output_path,
        "vertices_before": len(mesh.vertices),
        "vertices_after": len(unwrapped.vertices),
        "faces_before": len(mesh.faces),
        "faces_after": len(unwrapped.faces),
        "has_uv": True,
        "texture_size": texture_size,
    }


def main():
    parser = argparse.ArgumentParser(description="UV unwrap a mesh using xatlas")
    parser.add_argument("input", help="Input OBJ/GLB/GLTF file")
    parser.add_argument("output", help="Output OBJ file with UV coordinates")
    parser.add_argument("--texture-size", type=int, default=1024, help="Texture size (default: 1024)")
    args = parser.parse_args()

    if not os.path.exists(args.input):
        print(f"Error: Input file not found: {args.input}")
        sys.exit(1)

    try:
        result = unwrap_mesh(args.input, args.output, args.texture_size)
        print("\nUV unwrapping complete.")
        print(f"  Input:  {result['vertices_before']} verts, {result['faces_before']} faces")
        print(f"  Output: {result['vertices_after']} verts, {result['faces_after']} faces")
        print(f"  UV:     yes")
    except Exception as e:
        print(f"\nError: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
