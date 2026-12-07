
import { SimplifyModifier } from "three/addons/modifiers/SimplifyModifier.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

function getGeometryStats(object) {
  let vertices = 0;
  let triangles = 0;

  object.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;

    const geometry = child.geometry;
    const position = geometry.getAttribute("position");

    if (!position) return;

    vertices += position.count;

    const index = geometry.getIndex();

    triangles += Math.floor(
      (index ? index.count : position.count) / 3
    );
  });

  return { vertices, triangles };
}

export async function reduceModelPolygons(
  originalObject,
  reduction = 0.25
) {
  if (!originalObject?.isObject3D) {
    throw new Error("A valid Three.js model is required.");
  }

  if (
    !Number.isFinite(reduction) ||
    reduction <= 0 ||
    reduction > 0.9
  ) {
    throw new Error("Reduction must be greater than 0 and at most 0.9.");
  }

  const simplifiedObject = originalObject.clone(true);

  const sourceMeshes = [];
  const targetMeshes = [];

  originalObject.traverse((child) => {
    if (child.isMesh && child.geometry) {
      sourceMeshes.push(child);
    }
  });

  simplifiedObject.traverse((child) => {
    if (child.isMesh && child.geometry) {
      targetMeshes.push(child);
    }
  });

  if (sourceMeshes.length !== targetMeshes.length) {
    throw new Error("Could not safely match model meshes.");
  }

  const modifier = new SimplifyModifier();

  for (let i = 0; i < sourceMeshes.length; i++) {
    const source = sourceMeshes[i];
    const target = targetMeshes[i];

    if (
      source.isSkinnedMesh ||
      (
        source.geometry.morphAttributes &&
        Object.keys(source.geometry.morphAttributes).length > 0
      )
    ) {
      throw new Error(
        "Polygon reduction is not supported for skinned or morph-target meshes."
      );
    }

    let workingGeometry = null;
    let weldedGeometry = null;

    try {
      // Work on a clone so the original model stays unchanged.
      workingGeometry = source.geometry.clone();

      const position = workingGeometry.getAttribute("position");

      if (!position || position.count < 5) {
        continue;
      }

      // Remove generated normals before welding.
      // They can prevent vertices at the same position
      // from being merged.
      workingGeometry.deleteAttribute("normal");

      // Preserve UVs and other available attributes.
      // Vertices are welded using the remaining attributes.
      weldedGeometry = mergeVertices(workingGeometry);

      const weldedPosition =
        weldedGeometry.getAttribute("position");

      if (!weldedPosition || weldedPosition.count < 5) {
        continue;
      }

      // Calculate the removal count AFTER welding.
      const removeCount = Math.floor(
        weldedPosition.count * reduction
      );

      const safeRemoveCount = Math.min(
        removeCount,
        weldedPosition.count - 4
      );

      if (safeRemoveCount <= 0) {
        continue;
      }

      // Simplify the indexed, welded geometry.
      const simplifiedGeometry = await modifier.modify(
        weldedGeometry,
        safeRemoveCount
      );

      if (
        !simplifiedGeometry ||
        typeof simplifiedGeometry.computeVertexNormals !== "function"
      ) {
        throw new Error(
          "Polygon simplification did not return valid geometry."
        );
      }

      // Recalculate normals for smooth shading.
      simplifiedGeometry.computeVertexNormals();
      simplifiedGeometry.computeBoundingBox();
      simplifiedGeometry.computeBoundingSphere();

     // Save the previous cloned geometry before replacing it.
const previousGeometry = target.geometry;

// Replace geometry only on the cloned model.
target.geometry = simplifiedGeometry;

// Dispose the previous cloned geometry to release GPU resources.
// Never dispose the original source geometry.
if (previousGeometry && previousGeometry !== simplifiedGeometry) {
  previousGeometry.dispose();
}
    } finally {
      if (workingGeometry) {
        workingGeometry.dispose();
      }

      if (weldedGeometry) {
        weldedGeometry.dispose();
      }
    }
  }

  const before = getGeometryStats(originalObject);
  const after = getGeometryStats(simplifiedObject);

  const verticesSaved = Math.max(
    0,
    before.vertices - after.vertices
  );

  const trianglesSaved = Math.max(
    0,
    before.triangles - after.triangles
  );

  return {
    simplifiedObject,
    before,
    after,
    verticesSaved,
    trianglesSaved,

    triangleReduction:
      before.triangles > 0
        ? Number(
            (
              (trianglesSaved / before.triangles) * 100
            ).toFixed(2)
          )
        : 0,
  };
}
