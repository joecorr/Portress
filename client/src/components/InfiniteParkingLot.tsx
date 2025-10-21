import { useGLTF } from "@react-three/drei";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMemo, useState, useEffect, useRef } from "react";

// Floating lamppost component (just the light fixture, no post)
function FloatingLamppost({ position }: { position: [number, number, number] }) {
  const bobOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      const time = state.clock.elapsedTime;
      const bob = Math.sin(time * 0.5 + bobOffset) * 0.1;
      groupRef.current.position.y = position[1] + bob;
    }
  });
  
  return (
    <group ref={groupRef} position={position}>
      {/* Light housing */}
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.5, 0.3, 8]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.3} />
      </mesh>
      
      {/* Light bulb/glass cover */}
      <mesh position={[0, -0.25, 0]}>
        <sphereGeometry args={[0.35, 12, 12]} />
        <meshStandardMaterial 
          color="#ffeeaa" 
          emissive="#ffeeaa"
          emissiveIntensity={0.5}
          transparent
          opacity={0.6}
        />
      </mesh>
      
      {/* Point light */}
      <pointLight 
        position={[0, -0.2, 0]} 
        intensity={20} 
        distance={15} 
        color="#fff8e1"
        castShadow
      />
    </group>
  );
}

// Wooden pallet pile component
function PalletPile({ position }: { position: [number, number, number] }) {
  const palletHeight = 0.15;
  const palletWidth = 1.2;
  const palletDepth = 1.0;
  const pileHeight = useMemo(() => 3 + Math.floor(Math.random() * 3), []);
  const rotation = useMemo(() => Math.random() * Math.PI * 2, []);
  const palletOffsets = useMemo(() => {
    return Array.from({ length: pileHeight }, () => ({
      offset: (Math.random() - 0.5) * 0.1,
      rotationOffset: (Math.random() - 0.5) * 0.1
    }));
  }, [pileHeight]);
  
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {palletOffsets.map((offsets, i) => (
        <group key={i} position={[offsets.offset, i * palletHeight, offsets.offset]} rotation={[0, offsets.rotationOffset, 0]}>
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
      ))}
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

interface VehicleState {
  isOnMission: boolean;
  targetPosition: [number, number, number] | null;
  currentPosition: [number, number, number];
  currentRotation: number;
  waypoints: [number, number, number][];
}

function VehicleInstance({ 
  modelPath, 
  position, 
  rotation,
  additionalRotation,
  scale,
  vehicleIndex,
  onMission,
  palletPositions,
  onMissionComplete
}: { 
  modelPath: string; 
  position: [number, number, number]; 
  rotation: number;
  additionalRotation: number;
  scale: number;
  vehicleIndex: number;
  onMission: boolean;
  palletPositions: [number, number, number][];
  onMissionComplete: (index: number) => void;
}) {
  const { scene } = useGLTF(modelPath);
  const [groundOffset, setGroundOffset] = useState(0);
  const groupRef = useRef<THREE.Group>(null);
  const timeOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  const currentPosRef = useRef<[number, number, number]>(position);
  const currentRotRef = useRef(0);
  const [waypoints, setWaypoints] = useState<[number, number, number][]>([]);
  const waypointIndexRef = useRef(0);
  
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

  useEffect(() => {
    if (onMission && waypoints.length === 0) {
      const newWaypoints: [number, number, number][] = [];
      const numWaypoints = 8 + Math.floor(Math.random() * 5);
      
      for (let i = 0; i < numWaypoints; i++) {
        let validWaypoint = false;
        let attempts = 0;
        
        while (!validWaypoint && attempts < 30) {
          const x = (Math.random() - 0.5) * 180;
          const z = (Math.random() - 0.5) * 150 + 25;
          
          validWaypoint = true;
          for (const palletPos of palletPositions) {
            const dx = x - palletPos[0];
            const dz = z - palletPos[2];
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < 5) {
              validWaypoint = false;
              break;
            }
          }
          
          if (validWaypoint) {
            newWaypoints.push([x, 0, z]);
          }
          attempts++;
        }
      }
      
      newWaypoints.push(position);
      setWaypoints(newWaypoints);
      waypointIndexRef.current = 0;
    }
  }, [onMission, palletPositions, position, waypoints.length]);

  useFrame((state) => {
    if (!groupRef.current) return;

    if (onMission && waypoints.length > 0) {
      const targetWaypoint = waypoints[waypointIndexRef.current];
      if (!targetWaypoint) return;

      const currentPos = currentPosRef.current;
      const dx = targetWaypoint[0] - currentPos[0];
      const dz = targetWaypoint[2] - currentPos[2];
      const distance = Math.sqrt(dx * dx + dz * dz);

      if (distance < 1) {
        waypointIndexRef.current++;
        if (waypointIndexRef.current >= waypoints.length) {
          setWaypoints([]);
          currentPosRef.current = position;
          currentRotRef.current = 0;
          onMissionComplete(vehicleIndex);
        }
      } else {
        const speed = 0.15;
        let moveX = (dx / distance) * speed;
        let moveZ = (dz / distance) * speed;
        
        let proposedX = currentPos[0] + moveX;
        let proposedZ = currentPos[2] + moveZ;
        
        let tooClose = false;
        for (const palletPos of palletPositions) {
          const pdx = proposedX - palletPos[0];
          const pdz = proposedZ - palletPos[2];
          const palletDist = Math.sqrt(pdx * pdx + pdz * pdz);
          if (palletDist < 3) {
            tooClose = true;
            const avoidAngle = Math.atan2(pdz, pdx);
            moveX += Math.cos(avoidAngle) * 0.05;
            moveZ += Math.sin(avoidAngle) * 0.05;
            break;
          }
        }
        
        const newPos: [number, number, number] = [
          currentPos[0] + moveX,
          currentPos[1],
          currentPos[2] + moveZ
        ];
        currentPosRef.current = newPos;
        
        const targetRotation = Math.atan2(dx, dz);
        currentRotRef.current = targetRotation;
        
        groupRef.current.position.set(newPos[0], newPos[1] + groundOffset, newPos[2]);
        groupRef.current.rotation.y = targetRotation + additionalRotation;
      }
    } else {
      const time = state.clock.elapsedTime + timeOffset;
      const currentPos = currentPosRef.current;
      const currentRot = currentRotRef.current;
      
      const rumbleX = Math.sin(time * 15) * 0.003;
      const rumbleZ = Math.cos(time * 12) * 0.003;
      const rumbleY = Math.sin(time * 20) * 0.002;
      
      groupRef.current.position.x = currentPos[0] + rumbleX;
      groupRef.current.position.y = currentPos[1] + groundOffset + rumbleY;
      groupRef.current.position.z = currentPos[2] + rumbleZ;
      
      groupRef.current.rotation.x = Math.sin(time * 8) * 0.002;
      groupRef.current.rotation.z = Math.cos(time * 10) * 0.002;
      groupRef.current.rotation.y = currentRot + additionalRotation;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive 
        object={clonedScene} 
        scale={scale}
      />
    </group>
  );
}

export default function InfiniteParkingLot() {
  const asphaltTexture = useTexture("/textures/asphalt.png");
  const [vehicleMissions, setVehicleMissions] = useState<boolean[]>(
    VEHICLE_CONFIGS.map(() => false)
  );
  
  useMemo(() => {
    asphaltTexture.wrapS = asphaltTexture.wrapT = THREE.RepeatWrapping;
    asphaltTexture.repeat.set(25, 10);
  }, [asphaltTexture]);

  useEffect(() => {
    const handleMissionStart = (e: CustomEvent) => {
      const vehicleIndex = e.detail.vehicleIndex;
      setVehicleMissions(prev => {
        const newMissions = [...prev];
        newMissions[vehicleIndex] = true;
        return newMissions;
      });
    };

    window.addEventListener('startMission', handleMissionStart as EventListener);
    return () => window.removeEventListener('startMission', handleMissionStart as EventListener);
  }, []);

  const handleMissionComplete = (vehicleIndex: number) => {
    setVehicleMissions(prev => {
      const newMissions = [...prev];
      newMissions[vehicleIndex] = false;
      return newMissions;
    });
    
    window.dispatchEvent(new CustomEvent('missionCompleted', {
      detail: { vehicleIndex }
    }));
  };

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

      {/* Floating lampposts in parking garage */}
      {[-lotWidth / 4, lotWidth / 4].map((x, idx) => (
        <FloatingLamppost 
          key={`lamppost-${idx}`} 
          position={[x, 6, parkingOffsetZ]} 
        />
      ))}
      <FloatingLamppost position={[0, 6.5, parkingOffsetZ + lotDepth / 3]} />
      <FloatingLamppost position={[0, 6.5, parkingOffsetZ - lotDepth / 3]} />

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
            vehicleIndex={index}
            onMission={vehicleMissions[index]}
            palletPositions={palletPositions}
            onMissionComplete={handleMissionComplete}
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
