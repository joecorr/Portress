import { useGLTF } from "@react-three/drei";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMemo, useState, useEffect, useRef } from "react";

// Wooden pallet pile component
function PalletPile({ position }: { position: [number, number, number] }) {
  const palletHeight = 0.15;
  const palletWidth = 1.2;
  const palletDepth = 1.0;
  const pileHeight = useMemo(() => 3 + Math.floor(Math.random() * 3), []);
  const rotation = useMemo(() => Math.random() * Math.PI * 2, []);
  
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {Array.from({ length: pileHeight }).map((_, i) => {
        const offset = (Math.random() - 0.5) * 0.1;
        const rotationOffset = (Math.random() - 0.5) * 0.1;
        return (
          <group key={i} position={[offset, i * palletHeight, offset]} rotation={[0, rotationOffset, 0]}>
            {/* Main pallet deck */}
            <mesh position={[0, palletHeight / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[palletWidth, palletHeight, palletDepth]} />
              <meshStandardMaterial color="#5c4033" roughness={0.9} metalness={0.1} />
            </mesh>
            {/* Pallet slats */}
            {[-0.3, 0, 0.3].map((z, idx) => (
              <mesh key={idx} position={[0, palletHeight / 2, z]} castShadow>
                <boxGeometry args={[palletWidth, palletHeight * 0.5, 0.08]} />
                <meshStandardMaterial color="#4a352a" roughness={0.95} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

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
  const groupRef = useRef<THREE.Group>(null);
  const timeOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  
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

  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.elapsedTime + timeOffset;
      
      const rumbleX = Math.sin(time * 15) * 0.003;
      const rumbleZ = Math.cos(time * 12) * 0.003;
      const rumbleY = Math.sin(time * 20) * 0.002;
      
      groupRef.current.position.x = position[0] + rumbleX;
      groupRef.current.position.y = position[1] + groundOffset + rumbleY;
      groupRef.current.position.z = position[2] + rumbleZ;
      
      groupRef.current.rotation.x = Math.sin(time * 8) * 0.002;
      groupRef.current.rotation.z = Math.cos(time * 10) * 0.002;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive 
        object={clonedScene} 
        rotation={[0, rotation + additionalRotation, 0]}
        scale={scale}
      />
    </group>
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

  // Port grounds dimensions
  const portWidth = 200;
  const portDepth = 200;
  const parkingOffsetZ = -portDepth / 2 + lotDepth / 2;

  // Generate pallet pile positions (pre-calculate to avoid re-randomization)
  const palletPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    const numPiles = 25;
    const minDistance = 8;
    
    for (let i = 0; i < numPiles; i++) {
      let attempts = 0;
      let validPosition = false;
      let x = 0, z = 0;
      
      while (!validPosition && attempts < 50) {
        x = (Math.random() - 0.5) * (portWidth - 20);
        z = (Math.random() - 0.5) * (portDepth - 40) + 20;
        
        // Check distance from parking area
        if (z < parkingOffsetZ + lotDepth / 2 + 10) {
          attempts++;
          continue;
        }
        
        // Check distance from other piles
        validPosition = true;
        for (const pos of positions) {
          const dx = x - pos[0];
          const dz = z - pos[2];
          const dist = Math.sqrt(dx * dx + dz * dz);
          if (dist < minDistance) {
            validPosition = false;
            break;
          }
        }
        attempts++;
      }
      
      if (validPosition) {
        positions.push([x, 0, z]);
      }
    }
    return positions;
  }, [portWidth, portDepth, parkingOffsetZ, lotDepth]);

  return (
    <group>
      {/* Large port grounds (concrete/asphalt) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[portWidth, portDepth]} />
        <meshStandardMaterial 
          color="#3a3a3a"
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {/* Parking lot area (darker asphalt with texture) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, parkingOffsetZ]} receiveShadow>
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
            position={[x, 0.02, parkingOffsetZ]} 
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
        const z = parkingOffsetZ;
        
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

      {/* Side fence posts for parking area */}
      {[-lotWidth / 2 - 2, lotWidth / 2 + 2].map((x, idx) => (
        <group key={`fence-${idx}`}>
          {[-lotDepth / 2 + 2, lotDepth / 2 - 2].map((z, zIdx) => (
            <mesh key={`post-${zIdx}`} position={[x, 2, parkingOffsetZ + z]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 4, 8]} />
              <meshStandardMaterial color="#444444" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Port boundary fence */}
      {[-portWidth / 2, portWidth / 2].map((x, idx) => (
        <group key={`port-fence-x-${idx}`}>
          {Array.from({ length: 10 }).map((_, i) => {
            const z = -portDepth / 2 + (i * portDepth / 9);
            return (
              <mesh key={`port-post-${i}`} position={[x, 1.5, z]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 3, 6]} />
                <meshStandardMaterial color="#333333" metalness={0.5} roughness={0.5} />
              </mesh>
            );
          })}
        </group>
      ))}
      {[-portDepth / 2, portDepth / 2].map((z, idx) => (
        <group key={`port-fence-z-${idx}`}>
          {Array.from({ length: 10 }).map((_, i) => {
            const x = -portWidth / 2 + (i * portWidth / 9);
            return (
              <mesh key={`port-post-${i}`} position={[x, 1.5, z]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 3, 6]} />
                <meshStandardMaterial color="#333333" metalness={0.5} roughness={0.5} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Wooden pallet pile obstacles */}
      {palletPositions.map((pos, idx) => (
        <PalletPile key={`pallet-${idx}`} position={pos} />
      ))}
    </group>
  );
}
