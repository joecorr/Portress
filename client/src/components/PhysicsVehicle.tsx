import { useRef, useEffect, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';

interface PhysicsVehicleProps {
  world: CANNON.World;
  modelPath: string;
  position: [number, number, number];
  rotation: number;
  additionalRotation: number;
  scale: number;
  vehicleIndex: number;
  onMission: boolean;
  palletPositions: [number, number, number][];
  onMissionComplete: (index: number) => void;
  hitchPositionRef: React.MutableRefObject<[number, number, number]>;
  hitchRotationRef: React.MutableRefObject<number>;
  chassisBodyRef?: React.MutableRefObject<CANNON.Body | null>;
}

export default function PhysicsVehicle({
  world,
  modelPath,
  position,
  rotation,
  additionalRotation,
  scale,
  vehicleIndex,
  onMission,
  palletPositions,
  onMissionComplete,
  hitchPositionRef,
  hitchRotationRef,
  chassisBodyRef
}: PhysicsVehicleProps) {
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef<THREE.Group>(null);
  const vehicleRef = useRef<CANNON.RaycastVehicle | null>(null);
  const localChassisBodyRef = useRef<CANNON.Body | null>(null);
  const [groundOffset, setGroundOffset] = useState(0);
  const vehicleHalfLengthRef = useRef(2.1);
  
  const [waypoints, setWaypoints] = useState<[number, number, number][]>([]);
  const waypointIndexRef = useRef(0);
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
    
    const size = new THREE.Vector3();
    box.getSize(size);
    vehicleHalfLengthRef.current = Math.max(size.x, size.z) / 2;
  }, [clonedScene, scale]);

  useEffect(() => {
    if (!world) return;

    const truckDims = { x: 1.8, y: 1.0, z: 4.2 };
    const truckMass = 2200;

    const chassisBody = new CANNON.Body({
      mass: truckMass,
      angularDamping: 0.2,
      linearDamping: 0.05
    });
    chassisBody.addShape(new CANNON.Box(new CANNON.Vec3(truckDims.x / 2, truckDims.y / 2, truckDims.z / 2)));
    chassisBody.position.set(position[0], position[1] + 0.75, position[2]);
    world.addBody(chassisBody);
    localChassisBodyRef.current = chassisBody;
    
    if (chassisBodyRef) {
      chassisBodyRef.current = chassisBody;
    }

    const vehicle = new CANNON.RaycastVehicle({
      chassisBody: chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2
    });

    const wheelOptions = {
      radius: 0.45,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 28,
      suspensionRestLength: 0.35,
      frictionSlip: 2.6,
      dampingRelaxation: 3.0,
      dampingCompression: 4.0,
      maxSuspensionForce: 1e5,
      rollInfluence: 0.05,
      axleLocal: new CANNON.Vec3(1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3()
    };

    const w = truckDims.x / 2 - 0.2;
    const fz = truckDims.z / 2 - 0.6;
    const rz = -truckDims.z / 2 + 0.6;

    [
      new CANNON.Vec3(-w, 0, fz),
      new CANNON.Vec3(w, 0, fz),
      new CANNON.Vec3(-w, 0, rz),
      new CANNON.Vec3(w, 0, rz)
    ].forEach(p => {
      const o = { ...wheelOptions, chassisConnectionPointLocal: p.clone() };
      vehicle.addWheel(o);
    });

    vehicle.addToWorld(world);
    vehicleRef.current = vehicle;

    return () => {
      if (vehicleRef.current) {
        vehicleRef.current.removeFromWorld(world);
      }
      if (localChassisBodyRef.current) {
        world.removeBody(localChassisBodyRef.current);
      }
      if (chassisBodyRef) {
        chassisBodyRef.current = null;
      }
    };
  }, [world, position, chassisBodyRef]);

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
    if (!groupRef.current || !vehicleRef.current || !localChassisBodyRef.current) return;

    const chassisBody = localChassisBodyRef.current;
    const vehicle = vehicleRef.current;

    if (onMission && waypoints.length > 0) {
      const targetWaypoint = waypoints[waypointIndexRef.current];
      if (!targetWaypoint) return;

      const currentPos = chassisBody.position;
      const dx = targetWaypoint[0] - currentPos.x;
      const dz = targetWaypoint[2] - currentPos.z;
      const distance = Math.sqrt(dx * dx + dz * dz);

      if (distance < 2) {
        waypointIndexRef.current++;
        if (waypointIndexRef.current >= waypoints.length) {
          setWaypoints([]);
          vehicle.applyEngineForce(0, 2);
          vehicle.applyEngineForce(0, 3);
          vehicle.setBrake(100, 0);
          vehicle.setBrake(100, 1);
          vehicle.setBrake(100, 2);
          vehicle.setBrake(100, 3);
          onMissionComplete(vehicleIndex);
        }
      } else {
        const targetAngle = Math.atan2(dx, dz);
        const currentRotation = Math.atan2(
          2 * (chassisBody.quaternion.w * chassisBody.quaternion.y + chassisBody.quaternion.x * chassisBody.quaternion.z),
          1 - 2 * (chassisBody.quaternion.y * chassisBody.quaternion.y + chassisBody.quaternion.z * chassisBody.quaternion.z)
        );

        let angleDiff = targetAngle - currentRotation;
        while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
        while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;

        const steering = Math.max(-0.45, Math.min(0.45, angleDiff * 0.8));
        vehicle.setSteeringValue(steering, 0);
        vehicle.setSteeringValue(steering, 1);

        const engineForce = distance > 5 ? 1800 : 900;
        vehicle.applyEngineForce(engineForce, 2);
        vehicle.applyEngineForce(engineForce, 3);
        vehicle.setBrake(0, 0);
        vehicle.setBrake(0, 1);
        vehicle.setBrake(0, 2);
        vehicle.setBrake(0, 3);
      }
    } else {
      vehicle.applyEngineForce(0, 2);
      vehicle.applyEngineForce(0, 3);
      vehicle.setSteeringValue(0, 0);
      vehicle.setSteeringValue(0, 1);
      vehicle.setBrake(50, 0);
      vehicle.setBrake(50, 1);
      vehicle.setBrake(50, 2);
      vehicle.setBrake(50, 3);
    }

    groupRef.current.position.copy(chassisBody.position as any);
    groupRef.current.quaternion.copy(chassisBody.quaternion as any);

    if (additionalRotation !== 0) {
      const additionalQuat = new THREE.Quaternion();
      additionalQuat.setFromEuler(new THREE.Euler(0, additionalRotation, 0));
      groupRef.current.quaternion.multiply(additionalQuat);
    }

    const heading = Math.atan2(
      2 * (chassisBody.quaternion.w * chassisBody.quaternion.y + chassisBody.quaternion.x * chassisBody.quaternion.z),
      1 - 2 * (chassisBody.quaternion.y * chassisBody.quaternion.y + chassisBody.quaternion.z * chassisBody.quaternion.z)
    );
    const hitchBack = vehicleHalfLengthRef.current + 0.5;
    
    hitchPositionRef.current = [
      chassisBody.position.x - Math.sin(heading) * hitchBack,
      chassisBody.position.y - 0.75,
      chassisBody.position.z - Math.cos(heading) * hitchBack
    ];
    hitchRotationRef.current = heading;
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} scale={scale} />
    </group>
  );
}
