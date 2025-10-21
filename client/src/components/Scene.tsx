import { useEffect, useState } from "react";
import { OrbitControls, Stats, Environment } from "@react-three/drei";
import * as THREE from "three";
import NoirPostProcessing from "./NoirPostProcessing";
import InfiniteParkingLot from "./InfiniteParkingLot";
import PhysicsWorld from "./PhysicsWorld";

export default function Scene() {
  const [enablePostProcessing, setEnablePostProcessing] = useState(true);
  const [blackAndWhite, setBlackAndWhite] = useState(true);
  const [filmGrain, setFilmGrain] = useState(true);
  const [vignette, setVignette] = useState(true);

  // Listen for toggle events from UI
  useEffect(() => {
    const handleToggle = (e: CustomEvent) => {
      setEnablePostProcessing(e.detail.enabled);
      if (e.detail.blackAndWhite !== undefined) setBlackAndWhite(e.detail.blackAndWhite);
      if (e.detail.filmGrain !== undefined) setFilmGrain(e.detail.filmGrain);
      if (e.detail.vignette !== undefined) setVignette(e.detail.vignette);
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
        position={[50, 80, 20]}
        intensity={2.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={200}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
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

      {/* Infinite Parking Lot with Multiple Vehicle Models */}
      <PhysicsWorld>
        {(world) => <InfiniteParkingLot world={world} />}
      </PhysicsWorld>

      {/* Camera Controls - Orbit and explore the port */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={20}
        maxDistance={300}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 0, -40]}
      />

      {/* Performance Stats */}
      <Stats />

      {/* Post-Processing Effects */}
      {enablePostProcessing && (
        <NoirPostProcessing 
          blackAndWhite={blackAndWhite}
          filmGrain={filmGrain}
          vignette={vignette}
        />
      )}
    </>
  );
}
