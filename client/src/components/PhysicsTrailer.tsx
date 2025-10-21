import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';

interface PhysicsTrailerProps {
  world: CANNON.World;
  truckBody: CANNON.Body;
  hitchPosRef: React.MutableRefObject<[number, number, number]>;
  hitchRotRef: React.MutableRefObject<number>;
}

export default function PhysicsTrailer({
  world,
  truckBody,
  hitchPosRef,
  hitchRotRef
}: PhysicsTrailerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const trailerBodyRef = useRef<CANNON.Body | null>(null);
  const trailerVehicleRef = useRef<CANNON.RaycastVehicle | null>(null);
  const constraintsRef = useRef<CANNON.Constraint[]>([]);

  const trailerLength = 3.5;
  const trailerWidth = 2.0;
  const trailerHeight = 0.6;

  useEffect(() => {
    if (!world || !truckBody) return;

    const trailerDims = { x: trailerWidth, y: trailerHeight * 2, z: trailerLength };
    const trailerMass = 1200;

    const initialHeading = hitchRotRef.current;
    const frontOffset = trailerLength / 2 + 0.3;
    const initialPos = new CANNON.Vec3(
      hitchPosRef.current[0] - Math.sin(initialHeading) * frontOffset,
      hitchPosRef.current[1] + 0.7,
      hitchPosRef.current[2] - Math.cos(initialHeading) * frontOffset
    );

    const trailerBody = new CANNON.Body({
      mass: trailerMass,
      angularDamping: 0.5,
      linearDamping: 0.08
    });
    trailerBody.addShape(new CANNON.Box(new CANNON.Vec3(trailerDims.x / 2, trailerDims.y / 2, trailerDims.z / 2)));
    trailerBody.position.copy(initialPos);
    
    const initialQuat = new CANNON.Quaternion();
    initialQuat.setFromEuler(0, initialHeading, 0);
    trailerBody.quaternion.copy(initialQuat);
    
    world.addBody(trailerBody);
    trailerBodyRef.current = trailerBody;

    const trailerVehicle = new CANNON.RaycastVehicle({
      chassisBody: trailerBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2
    });

    const axleZ = -trailerDims.z * 0.2;
    const axleHalfWidth = trailerDims.x / 2 - 0.15;

    const trWheel = {
      radius: 0.42,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 24,
      suspensionRestLength: 0.35,
      frictionSlip: 2.2,
      dampingRelaxation: 3.0,
      dampingCompression: 4.0,
      maxSuspensionForce: 1e5,
      rollInfluence: 0.08,
      axleLocal: new CANNON.Vec3(1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3()
    };

    trailerVehicle.addWheel({
      ...trWheel,
      chassisConnectionPointLocal: new CANNON.Vec3(-axleHalfWidth, 0, axleZ)
    });
    trailerVehicle.addWheel({
      ...trWheel,
      chassisConnectionPointLocal: new CANNON.Vec3(axleHalfWidth, 0, axleZ)
    });

    trailerVehicle.addToWorld(world);
    trailerVehicleRef.current = trailerVehicle;

    const hitchHeight = 0.65;
    const truckHitchLocal = new CANNON.Vec3(0, hitchHeight, -2.1);
    const trailerHitchLocal = new CANNON.Vec3(0, hitchHeight, trailerDims.z / 2 - 0.10);

    const yawAxisTruck = new CANNON.Vec3(0, 1, 0);
    const yawAxisTrailer = new CANNON.Vec3(0, 1, 0);

    const hitchYaw = new CANNON.HingeConstraint(truckBody, trailerBody, {
      pivotA: truckHitchLocal,
      axisA: yawAxisTruck,
      pivotB: trailerHitchLocal,
      axisB: yawAxisTrailer,
      collideConnected: false
    });

    const deg2rad = (d: number) => d * Math.PI / 180;
    hitchYaw.enableMotor();
    hitchYaw.setMotorSpeed(0);
    hitchYaw.setMotorMaxForce(60);

    world.addConstraint(hitchYaw);
    constraintsRef.current.push(hitchYaw);

    const keepLength = 0.02;
    const hitchKeeper = new CANNON.DistanceConstraint(truckBody, trailerBody, keepLength, 1e6);
    world.addConstraint(hitchKeeper);
    constraintsRef.current.push(hitchKeeper);

    const pitchAxisTruck = new CANNON.Vec3(1, 0, 0);
    const pitchAxisTrailer = new CANNON.Vec3(1, 0, 0);

    const hitchPitch = new CANNON.HingeConstraint(truckBody, trailerBody, {
      pivotA: truckHitchLocal,
      axisA: pitchAxisTruck,
      pivotB: trailerHitchLocal,
      axisB: pitchAxisTrailer,
      collideConnected: false
    });
    world.addConstraint(hitchPitch);
    constraintsRef.current.push(hitchPitch);

    return () => {
      constraintsRef.current.forEach(constraint => world.removeConstraint(constraint));
      constraintsRef.current = [];
      
      if (trailerVehicleRef.current) {
        trailerVehicleRef.current.removeFromWorld(world);
      }
      if (trailerBodyRef.current) {
        world.removeBody(trailerBodyRef.current);
      }
    };
  }, [world, truckBody]);

  useFrame(() => {
    if (!groupRef.current || !trailerBodyRef.current) return;

    groupRef.current.position.copy(trailerBodyRef.current.position as any);
    groupRef.current.quaternion.copy(trailerBodyRef.current.quaternion as any);
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, trailerHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[trailerWidth, trailerHeight, trailerLength]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.8} metalness={0.3} />
      </mesh>
      
      <mesh position={[trailerWidth / 2 + 0.05, trailerHeight + 0.25, 0]} castShadow>
        <boxGeometry args={[0.08, 0.5, trailerLength]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} metalness={0.2} />
      </mesh>
      <mesh position={[-trailerWidth / 2 - 0.05, trailerHeight + 0.25, 0]} castShadow>
        <boxGeometry args={[0.08, 0.5, trailerLength]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} metalness={0.2} />
      </mesh>
      <mesh position={[0, trailerHeight + 0.25, -trailerLength / 2 - 0.04]} castShadow>
        <boxGeometry args={[trailerWidth, 0.5, 0.08]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} metalness={0.2} />
      </mesh>
      
      {[-0.7, 0.7].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.25, -0.8]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.25, 12]} />
            <meshStandardMaterial color="#111111" roughness={0.9} />
          </mesh>
          <mesh position={[x, 0.25, 0.8]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.25, 12]} />
            <meshStandardMaterial color="#111111" roughness={0.9} />
          </mesh>
        </group>
      ))}
      
      <mesh position={[0, 0.35, trailerLength / 2 + 0.3]} castShadow>
        <boxGeometry args={[0.15, 0.15, 0.6]} />
        <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  );
}
