// src/utils/modelMetrics.js — Compute metrics from a Three.js scene/object
import * as THREE from "three";

export function computeModelMetrics(object) {
  if (!object) {
    return { dimensions: { x: 0, y: 0, z: 0 }, triangleCount: 0, hasTexture: false };
  }

  let triangleCount = 0;
  let hasTexture = false;
  const box = new THREE.Box3();

  object.traverse((child) => {
    if (child.isMesh && child.geometry) {
      const geo = child.geometry;
      if (geo.index) {
        triangleCount += geo.index.count / 3;
      } else if (geo.attributes && geo.attributes.position) {
        triangleCount += geo.attributes.position.count / 3;
      }
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          if (mat.map || mat.emissiveMap || mat.normalMap || mat.roughnessMap || mat.metalnessMap) {
            hasTexture = true;
          }
        }
      }
    }
  });

  const size = new THREE.Vector3();
  box.setFromObject(object);
  box.getSize(size);

  return {
    dimensions: { x: size.x, y: size.y, z: size.z },
    triangleCount: Math.round(triangleCount),
    hasTexture,
  };
}