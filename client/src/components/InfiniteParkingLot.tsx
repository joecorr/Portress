import { useGLTF } from "@react-three/drei";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useMemo } from "react";

// Vehicle model paths - only valid GLB files currently downloaded
const VEHICLE_MODELS = [
  "/models/milk-truck.glb",
  "/models/toy-car.glb",
  "/models/antique-camera.glb",
  "/models/truck-sample.glb",
];

function VehicleInstance({ modelPath, position, rotation }: { modelPath: string; position: [number, number, number]; rotation: number }) {
  const { scene } = useGLTF(modelPath);
  
  // Clone the scene to allow multiple instances
  const clonedScene = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return cloned;
  }, [scene]);

  return (
    <primitive 
      object={clonedScene} 
      position={position}
      rotation={[0, rotation, 0]}
      scale={2}
    />
  );
}

export default function InfiniteParkingLot() {
  const asphaltTexture = useTexture("/textures/asphalt.png");
  
  // Configure texture for tiling
  useMemo(() => {
    asphaltTexture.wrapS = asphaltTexture.wrapT = THREE.RepeatWrapping;
    asphaltTexture.repeat.set(50, 200);
  }, [asphaltTexture]);

  // Parking lot parameters
  const parkingSpotWidth = 8;
  const parkingSpotDepth = 12;
  const rowsPerSide = 50; // 50 rows on each side = 100 total
  const spotsPerRow = VEHICLE_MODELS.length;
  
  // Generate parking spots
  const parkingSpots = useMemo(() => {
    const spots = [];
    
    for (let row = -rowsPerSide; row < rowsPerSide; row++) {
      for (let spot = 0; spot < spotsPerRow; spot++) {
        const modelIndex = spot % VEHICLE_MODELS.length;
        const x = (spot - spotsPerRow / 2) * parkingSpotWidth;
        const z = row * parkingSpotDepth;
        
        spots.push({
          modelPath: VEHICLE_MODELS[modelIndex],
          position: [x, 0, z] as [number, number, number],
          rotation: row % 2 === 0 ? 0 : Math.PI, // Alternate parking directions
        });
      }
    }
    
    return spots;
  }, []);

  return (
    <group>
      {/* Massive asphalt parking lot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[spotsPerRow * parkingSpotWidth, rowsPerSide * 2 * parkingSpotDepth]} />
        <meshStandardMaterial 
          map={asphaltTexture}
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      {/* Parking lane markings */}
      {Array.from({ length: spotsPerRow + 1 }).map((_, i) => {
        const x = (i - spotsPerRow / 2) * parkingSpotWidth - parkingSpotWidth / 2;
        return (
          <mesh 
            key={`line-${i}`}
            position={[x, 0.01, 0]} 
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.15, rowsPerSide * 2 * parkingSpotDepth]} />
            <meshBasicMaterial color="#ffff00" />
          </mesh>
        );
      })}

      {/* Render all vehicles */}
      {parkingSpots.map((spot, index) => (
        <VehicleInstance
          key={`vehicle-${index}`}
          modelPath={spot.modelPath}
          position={spot.position}
          rotation={spot.rotation}
        />
      ))}

      {/* Perimeter fence posts */}
      {Array.from({ length: 20 }).map((_, i) => {
        const z = (i - 10) * (rowsPerSide * 2 * parkingSpotDepth) / 20;
        return (
          <group key={`posts-${i}`}>
            <mesh position={[-(spotsPerRow * parkingSpotWidth) / 2 - 2, 2, z]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 4, 8]} />
              <meshStandardMaterial color="#444444" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[(spotsPerRow * parkingSpotWidth) / 2 + 2, 2, z]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 4, 8]} />
              <meshStandardMaterial color="#444444" metalness={0.6} roughness={0.4} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
