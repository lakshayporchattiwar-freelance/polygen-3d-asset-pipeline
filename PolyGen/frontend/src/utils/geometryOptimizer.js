
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Count vertices and triangles across all meshes in a model.
 */
function countGeometry(object) {
  let vertices = 0;
  let triangles = 0;
  let meshes = 0;

  object.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;

    const geometry = child.geometry;
    const position = geometry.getAttribute("position");

    if (!position) return;

    meshes += 1;
    vertices += position.count;

    const index = geometry.getIndex();
    const elementCount = index ? index.count : position.count;

    triangles += Math.floor(elementCount / 3);
  });

  return {
    vertices,
    triangles,
    meshes,
  };
}

/**
 * Create a separate model copy and merge only vertices
 * whose complete geometry attributes match.
 *
 * The original model is never modified.
 */
export function optimizeModelGeometry(
  originalObject,
  tolerance = 0.0001
) {
  if (!originalObject || !originalObject.isObject3D) {
    throw new Error("A valid Three.js model is required.");
  }

  if (!Number.isFinite(tolerance) || tolerance <= 0) {
    throw new Error("Tolerance must be a positive number.");
  }

  const before = countGeometry(originalObject);

  // Clone the hierarchy. Geometry is cloned separately below.
  const optimizedObject = originalObject.clone(true);

  const originalMeshes = [];
  const optimizedMeshes = [];

  originalObject.traverse((child) => {
    if (child.isMesh && child.geometry) {
      originalMeshes.push(child);
    }
  });

  optimizedObject.traverse((child) => {
    if (child.isMesh && child.geometry) {
      optimizedMeshes.push(child);
    }
  });

  if (originalMeshes.length !== optimizedMeshes.length) {
    throw new Error("Could not safely match the model meshes.");
  }

  optimizedMeshes.forEach((mesh, index) => {
    const sourceGeometry = originalMeshes[index].geometry;

    if (!sourceGeometry.getAttribute("position")) return;

    // Work on a separate geometry instance.
    const geometryCopy = sourceGeometry.clone();

    // Merge only vertices with matching attributes.
    const mergedGeometry = mergeVertices(
      geometryCopy,
      tolerance
    );

    mergedGeometry.computeBoundingBox();
    mergedGeometry.computeBoundingSphere();

    mesh.geometry = mergedGeometry;
  });

  const after = countGeometry(optimizedObject);

  return {
    optimizedObject,
    before,
    after,
    verticesSaved: Math.max(0, before.vertices - after.vertices),
    trianglesSaved: Math.max(0, before.triangles - after.triangles),
  };
}

/**
 * Calculate the percentage of duplicate vertex storage removed.
 */
export function getVertexReductionPercentage(before, after) {
  if (!before || before <= 0) return 0;

  return Number(
    (((before - after) / before) * 100).toFixed(2)
  );
}
