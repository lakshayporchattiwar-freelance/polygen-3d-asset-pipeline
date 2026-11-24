import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

export default function ModelViewer({ modelUrl }) {
  return (
    <div style={{ width: "100%", height: "400px", background: "#f0f0f5", borderRadius: "8px" }}>
      <Canvas camera={{ position: [3, 2, 4], fov: 45 }}>
        <ambientLight intensity={1} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <mesh>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#7654E8" />
        </mesh>
        <OrbitControls />
      </Canvas>
    </div>
  );
}