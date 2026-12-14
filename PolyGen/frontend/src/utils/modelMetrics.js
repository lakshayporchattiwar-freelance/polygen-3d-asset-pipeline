
import { Box3, Vector3 } from "three";

// Optimization thresholds used for initial model inspection.
const LIMITS = {
  triangles: {
    moderate: 50000,
    high: 150000,
  },
  meshes: {
    moderate: 10,
    high: 25,
  },
  materials: {
    moderate: 10,
    high: 20,
  },
  textures: {
    moderate: 5,
    high: 10,
  },
};

function getLevel(value, limits) {
  if (value > limits.high) return "High";
  if (value > limits.moderate) return "Moderate";
  return "Low";
}

// Calculate inspection metrics and optimization recommendations.
export function computeModelMetrics(object) {
  if (!object) {
    return {
      dimensions: { x: 0, y: 0, z: 0 },
      triangleCount: 0,
      vertexCount: 0,
      meshCount: 0,
      materialCount: 0,
      textureCount: 0,
      hasTexture: false,
      hasVertexColors: false,
      vertexColorMeshCount: 0,
      polygonLevel: "Low",
      meshLevel: "Low",
      materialLevel: "Low",
      textureLevel: "Low",
      optimizationStatus: "Unknown",
      recommendations: [],
    };
  }

  let triangleCount = 0;
  let vertexCount = 0;
  let meshCount = 0;
  let vertexColorMeshCount = 0;

  const materials = new Set();
  const textures = new Set();

  const textureProperties = [
    "map",
    "normalMap",
    "roughnessMap",
    "metalnessMap",
    "emissiveMap",
    "aoMap",
    "alphaMap",
    "bumpMap",
    "displacementMap",
    "envMap",
  ];

  object.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;

    meshCount++;

    const geometry = child.geometry;
    const position = geometry.attributes.position;
    const color = geometry.attributes.color;

    if (position) {
      vertexCount += position.count;
    }

    if (geometry.index) {
      triangleCount += Math.floor(geometry.index.count / 3);
    } else if (position) {
      triangleCount += Math.floor(position.count / 3);
    }

    // Detect RGB/RGBA vertex color attributes separately
    // from image textures stored in material maps.
    if (
      color &&
      color.count > 0 &&
      color.itemSize >= 3
    ) {
      vertexColorMeshCount++;
    }

    const meshMaterials = Array.isArray(child.material)
      ? child.material
      : child.material
        ? [child.material]
        : [];

    meshMaterials.forEach((material) => {
      materials.add(material);

      textureProperties.forEach((property) => {
        const texture = material[property];

        if (texture?.isTexture) {
          textures.add(texture);
        }
      });
    });
  });

  // Calculate model dimensions.
  const boundingBox = new Box3().setFromObject(object);
  const size = new Vector3();

  if (!boundingBox.isEmpty()) {
    boundingBox.getSize(size);
  }

  // Classify model complexity.
  const polygonLevel = getLevel(
    triangleCount,
    LIMITS.triangles
  );

  const meshLevel = getLevel(
    meshCount,
    LIMITS.meshes
  );

  const materialLevel = getLevel(
    materials.size,
    LIMITS.materials
  );

  const textureLevel = getLevel(
    textures.size,
    LIMITS.textures
  );

  // Generate optimization recommendations.
  const recommendations = [];

  if (polygonLevel === "High") {
    recommendations.push(
      "High polygon count. Consider reducing geometry using mesh decimation."
    );
  } else if (polygonLevel === "Moderate") {
    recommendations.push(
      "Moderate polygon count. Consider simplifying unnecessary geometry."
    );
  }

  if (meshLevel === "High") {
    recommendations.push(
      "Too many mesh objects. Consider combining compatible meshes."
    );
  } else if (meshLevel === "Moderate") {
    recommendations.push(
      "Review the number of mesh objects to reduce scene complexity."
    );
  }

  if (materialLevel === "High") {
    recommendations.push(
      "Many materials detected. Consider sharing or consolidating materials."
    );
  } else if (materialLevel === "Moderate") {
    recommendations.push(
      "Review material usage and reuse materials where possible."
    );
  }

  if (textureLevel === "High") {
    recommendations.push(
      "Many textures detected. Review texture usage and consider atlasing."
    );
  } else if (textureLevel === "Moderate") {
    recommendations.push(
      "Review texture usage and consider combining compatible textures."
    );
  }

  const levels = [
    polygonLevel,
    meshLevel,
    materialLevel,
    textureLevel,
  ];

  const optimizationStatus = levels.includes("High")
    ? "Heavy"
    : levels.includes("Moderate")
      ? "Needs Review"
      : "Good";

  if (recommendations.length === 0) {
    recommendations.push(
      "No major complexity warnings detected by the current inspection rules."
    );
  }

  return {
    dimensions: {
      x: Number(size.x.toFixed(3)),
      y: Number(size.y.toFixed(3)),
      z: Number(size.z.toFixed(3)),
    },

    triangleCount,
    vertexCount,
    meshCount,
    materialCount: materials.size,

    // Actual image textures in material maps.
    textureCount: textures.size,
    hasTexture: textures.size > 0,

    // Vertex colors are stored in geometry attributes.
    hasVertexColors: vertexColorMeshCount > 0,
    vertexColorMeshCount,

    polygonLevel,
    meshLevel,
    materialLevel,
    textureLevel,

    optimizationStatus,
    recommendations,
  };
}
