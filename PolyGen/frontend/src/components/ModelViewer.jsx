import React, { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import * as THREE from "three";

function LoadedOBJ({ url, materialUrl, onLoad }) {
  const [object, setObject] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const loadModel = async () => {
      try {
        const objLoader = new OBJLoader();
        if (materialUrl) {
          const mtlLoader = new MTLLoader();
          const materials = await new Promise((resolve, reject) => {
            mtlLoader.load(materialUrl, (mtl) => { mtl.preload(); resolve(mtl); }, undefined, (err) => reject(err));
          });
          objLoader.setMaterials(materials);
        }
        const loadedObject = await new Promise((resolve, reject) => {
          objLoader.load(url, (obj) => resolve(obj), undefined, (err) => reject(err));
        });
        if (!cancelled) {
          setObject(loadedObject);
          if (onLoad) onLoad(loadedObject);
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || "Failed to load");
      }
    };
    loadModel();
    return () => { cancelled = true; };
  }, [url, materialUrl, onLoad]);

  if (error) return <div style={{ color: "red", padding: "1rem" }}>{error}</div>;
  if (!object) return <div style={{ padding: "1rem", color: "#666" }}>Loading...</div>;
  return <primitive object={object} />;
}

function LoadedGLTF({ url, onLoad }) {
  const { scene } = useGLTF(url);
  useEffect(() => { if (scene && onLoad) onLoad(scene); }, [scene, onLoad]);
  return <primitive object={scene} />;
}

function getModelFormat(url) {
  if (!url) return null;
  const clean = url.split("?")[0].split("#")[0].toLowerCase();
  if (clean.endsWith(".obj")) return "OBJ";
  if (clean.endsWith(".glb")) return "GLB";
  if (clean.endsWith(".gltf")) return "GLTF";
  return null;
}

export default function ModelViewer({ modelUrl, materialUrl, autoRotate = false }) {
  const format = getModelFormat(modelUrl);

  if (!modelUrl) return <div style={{ padding: "2rem", textAlign: "center", color: "#666" }}>No model selected</div>;
  if (!format) return <div style={{ padding: "2rem", textAlign: "center", color: "red" }}>Unsupported format</div>;

  return (
    <div style={{ width: "100%", height: "400px" }}>
      <Canvas camera={{ position: [4, 3, 5], fov: 45 }}>
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={2} />
        <directionalLight position={[-5, 3, -5]} intensity={1} />
        <Suspense fallback={<div style={{ color: "#666" }}>Loading...</div>}>
          {format === "OBJ" && <LoadedOBJ url={modelUrl} materialUrl={materialUrl} />}
          {(format === "GLB" || format === "GLTF") && <LoadedGLTF url={modelUrl} />}
        </Suspense>
        <OrbitControls enableDamping dampingFactor={0.08} />
        <gridHelper args={[10, 10]} />
      </Canvas>
    </div>
  );
}