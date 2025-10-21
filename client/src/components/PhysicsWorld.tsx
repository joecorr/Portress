import { useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as CANNON from 'cannon-es';

interface PhysicsWorldProps {
  children: (world: CANNON.World) => React.ReactNode;
}

export default function PhysicsWorld({ children }: PhysicsWorldProps) {
  const [world, setWorld] = useState<CANNON.World | null>(null);

  useEffect(() => {
    const newWorld = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.81, 0)
    });
    
    newWorld.broadphase = new CANNON.SAPBroadphase(newWorld);
    newWorld.allowSleep = true;

    const groundMat = new CANNON.Material('ground');
    const tireMat = new CANNON.Material('tire');
    const groundTireCM = new CANNON.ContactMaterial(groundMat, tireMat, {
      friction: 1.2,
      restitution: 0.0,
      contactEquationStiffness: 1e7,
      contactEquationRelaxation: 3
    });
    newWorld.addContactMaterial(groundTireCM);

    const groundBody = new CANNON.Body({
      mass: 0,
      material: groundMat
    });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    newWorld.addBody(groundBody);

    setWorld(newWorld);

    return () => {
      newWorld.bodies.forEach(body => newWorld.removeBody(body));
      newWorld.constraints.forEach(constraint => newWorld.removeConstraint(constraint));
    };
  }, []);

  useFrame((_, delta) => {
    if (world) {
      const dt = Math.min(delta, 1 / 60);
      world.step(1 / 60, dt, 3);
    }
  });

  if (!world) return null;

  return <>{children(world)}</>;
}

export { CANNON };
