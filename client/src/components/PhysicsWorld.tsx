import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as CANNON from 'cannon-es';

interface PhysicsWorldProps {
  children: (world: CANNON.World) => React.ReactNode;
}

export default function PhysicsWorld({ children }: PhysicsWorldProps) {
  const worldRef = useRef<CANNON.World | null>(null);

  useEffect(() => {
    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.81, 0)
    });
    
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = true;

    const groundMat = new CANNON.Material('ground');
    const tireMat = new CANNON.Material('tire');
    const groundTireCM = new CANNON.ContactMaterial(groundMat, tireMat, {
      friction: 1.2,
      restitution: 0.0,
      contactEquationStiffness: 1e7,
      contactEquationRelaxation: 3
    });
    world.addContactMaterial(groundTireCM);

    const groundBody = new CANNON.Body({
      mass: 0,
      material: groundMat
    });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(groundBody);

    worldRef.current = world;

    return () => {
      world.bodies.forEach(body => world.removeBody(body));
      world.constraints.forEach(constraint => world.removeConstraint(constraint));
    };
  }, []);

  useFrame((_, delta) => {
    if (worldRef.current) {
      const dt = Math.min(delta, 1 / 60);
      worldRef.current.step(1 / 60, dt, 3);
    }
  });

  if (!worldRef.current) return null;

  return <>{children(worldRef.current)}</>;
}

export { CANNON };
