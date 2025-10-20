import { useGLTF } from "@react-three/drei";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useState, useEffect } from "react";

// Vehicle configurations with normalized scaling to roughly similar real-world sizes
const VEHICLE_CONFIGS = [
  { path: "/models/milk-truck.glb", scale: 0.5, rotation: 0, name: "Milk Truck" },
  { path: "/models/delivery-truck.glb", scale: 2.5, rotation: 0, name: "Delivery Truck" },
  { path: "/models/pickup.glb", scale: 2.5, rotation: 0, name: "Pickup" },
  { path: "/models/semi-truck.glb", scale: 2.5, rotation: -Math.PI / 2, name: "Semi Truck" },
];

function VehicleInstance({ 
  modelPath, 
  position, 
  rotation,
  additionalRotation,
  scale 
}: { 
  modelPath: string; 
  position: [number, number, number]; 
  rotation: number;
  additionalRotation: number;
  scale: number;
}) {
  const { scene } = useGLTF(modelPath);
  const [groundOffset, setGroundOffset] = useState(0);
  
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

  useEffect(() => {
    const tempScene = clonedScene.clone();
    tempScene.scale.set(scale, scale, scale);
    tempScene.updateMatrixWorld(true);
    
    const box = new THREE.Box3().setFromObject(tempScene);
    const offset = -box.min.y;
    setGroundOffset(offset);
  }, [clonedScene, scale]);

  return (
    <primitive 
      object={clonedScene} 
      position={[position[0], position[1] + groundOffset, position[2]]}
      rotation={[0, rotation + additionalRotation, 0]}
      scale={scale}
    />
  );
}

export default function InfiniteParkingLot() {
  const asphaltTexture = useTexture("/textures/asphalt.png");
  
  useMemo(() => {
    asphaltTexture.wrapS = asphaltTexture.wrapT = THREE.RepeatWrapping;
    asphaltTexture.repeat.set(25, 10);
  }, [asphaltTexture]);

  const parkingSpotWidth = 8;
  const lotWidth = VEHICLE_CONFIGS.length * parkingSpotWidth;
  const lotDepth = 12;

  return (
    <group>
      {/* Asphalt parking lot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[lotWidth, lotDepth]} />
        <meshStandardMaterial 
          map={asphaltTexture}
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      {/* Parking lane markings */}
      {Array.from({ length: VEHICLE_CONFIGS.length + 1 }).map((_, i) => {
        const x = (i - VEHICLE_CONFIGS.length / 2) * parkingSpotWidth - parkingSpotWidth / 2;
        return (
          <mesh 
            key={`line-${i}`}
            position={[x, 0.01, 0]} 
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.15, lotDepth]} />
            <meshBasicMaterial color="#ffff00" />
          </mesh>
        );
      })}

      {/* Render one of each vehicle model */}
      {VEHICLE_CONFIGS.map((config, index) => {
        const x = (index - VEHICLE_CONFIGS.length / 2 + 0.5) * parkingSpotWidth;
        const y = 0;
        const z = 0;
        
        return (
          <VehicleInstance
            key={`vehicle-${index}`}
            modelPath={config.path}
            position={[x, y, z]}
            rotation={0}
            additionalRotation={config.rotation}
            scale={config.scale}
          />
        );
      })}

      {/* Side fence posts */}
      {[-lotWidth / 2 - 2, lotWidth / 2 + 2].map((x, idx) => (
        <group key={`fence-${idx}`}>
          {[-lotDepth / 2 + 2, lotDepth / 2 - 2].map((z, zIdx) => (
            <mesh key={`post-${zIdx}`} position={[x, 2, z]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 4, 8]} />
              <meshStandardMaterial color="#444444" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
