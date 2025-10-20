import { useEffect, useState } from "react";
import { OrbitControls, Stats, Environment } from "@react-three/drei";
import * as THREE from "three";
import TractorTrailer from "./TractorTrailer";
import NoirPostProcessing from "./NoirPostProcessing";
import GravelLot from "./GravelLot";

export default function Scene() {
  const [enablePostProcessing, setEnablePostProcessing] = useState(true);

  // Listen for toggle events from UI
  useEffect(() => {
    const handleToggle = (e: CustomEvent) => {
      setEnablePostProcessing(e.detail.enabled);
    };
    
    window.addEventListener('togglePostProcessing', handleToggle as EventListener);
    return () => window.removeEventListener('togglePostProcessing', handleToggle as EventListener);
  }, []);

  return (
    <>
      {/* Background color - pure black for noir */}
      <color attach="background" args={["#000000"]} />
      
      {/* Dramatic Noir Lighting Setup */}
      {/* Key light - strong directional from upper right */}
      <directionalLight
        position={[10, 15, 5]}
        intensity={2.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0001}
      />
      
      {/* Rim light - subtle backlight for edge definition */}
      <directionalLight
        position={[-8, 5, -8]}
        intensity={0.8}
        color="#4444ff"
      />
      
      {/* Minimal fill light for contrast control */}
      <directionalLight
        position={[-5, 2, 10]}
        intensity={0.3}
        color="#ffffff"
      />
      
      {/* Ambient light - very low to maintain noir darkness */}
      <ambientLight intensity={0.1} />

      {/* Gravel Lot with Chainlink Fence */}
      <GravelLot />

      {/* Tractor Trailer Model */}
      <TractorTrailer />

      {/* Camera Controls - Orbit around the model */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={50}
        maxPolarAngle={Math.PI / 2}
        target={[0, 2, 0]}
      />

      {/* Performance Stats */}
      <Stats />

      {/* Post-Processing Effects */}
      {enablePostProcessing && <NoirPostProcessing />}
    </>
  );
}
