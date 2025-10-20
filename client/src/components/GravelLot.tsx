import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useMemo } from "react";

export default function GravelLot() {
  // Using asphalt texture as gravel substitute
  const gravelTexture = useTexture("/textures/asphalt.png");
  
  // Configure texture for tiling
  useMemo(() => {
    gravelTexture.wrapS = gravelTexture.wrapT = THREE.RepeatWrapping;
    gravelTexture.repeat.set(20, 20);
  }, [gravelTexture]);

  // Chainlink fence parameters
  const lotSize = 40;
  const fenceHeight = 3;
  const gateWidth = 8;

  // Create chainlink pattern material
  const fenceMaterial = new THREE.MeshStandardMaterial({
    color: "#666666",
    metalness: 0.8,
    roughness: 0.4,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7
  });

  const postMaterial = new THREE.MeshStandardMaterial({
    color: "#555555",
    metalness: 0.6,
    roughness: 0.5
  });

  return (
    <group>
      {/* Gravel ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[lotSize, lotSize]} />
        <meshStandardMaterial 
          map={gravelTexture}
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      {/* Back fence */}
      <group position={[0, fenceHeight / 2, -lotSize / 2]}>
        <mesh castShadow material={fenceMaterial}>
          <boxGeometry args={[lotSize, fenceHeight, 0.1]} />
        </mesh>
        {/* Posts */}
        {[-lotSize/2, -lotSize/4, 0, lotSize/4, lotSize/2].map((x, i) => (
          <mesh key={`back-post-${i}`} position={[x, 0, 0]} castShadow material={postMaterial}>
            <cylinderGeometry args={[0.1, 0.1, fenceHeight + 0.5, 8]} />
          </mesh>
        ))}
      </group>

      {/* Left fence */}
      <group position={[-lotSize / 2, fenceHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow material={fenceMaterial}>
          <boxGeometry args={[lotSize, fenceHeight, 0.1]} />
        </mesh>
        {/* Posts */}
        {[-lotSize/2, -lotSize/4, 0, lotSize/4, lotSize/2].map((z, i) => (
          <mesh key={`left-post-${i}`} position={[z, 0, 0]} castShadow material={postMaterial}>
            <cylinderGeometry args={[0.1, 0.1, fenceHeight + 0.5, 8]} />
          </mesh>
        ))}
      </group>

      {/* Right fence */}
      <group position={[lotSize / 2, fenceHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow material={fenceMaterial}>
          <boxGeometry args={[lotSize, fenceHeight, 0.1]} />
        </mesh>
        {/* Posts */}
        {[-lotSize/2, -lotSize/4, 0, lotSize/4, lotSize/2].map((z, i) => (
          <mesh key={`right-post-${i}`} position={[z, 0, 0]} castShadow material={postMaterial}>
            <cylinderGeometry args={[0.1, 0.1, fenceHeight + 0.5, 8]} />
          </mesh>
        ))}
      </group>

      {/* Front fence - left section (before gate) */}
      <group position={[-(lotSize - gateWidth) / 4 - gateWidth / 2, fenceHeight / 2, lotSize / 2]}>
        <mesh castShadow material={fenceMaterial}>
          <boxGeometry args={[(lotSize - gateWidth) / 2, fenceHeight, 0.1]} />
        </mesh>
        {/* Posts */}
        {[-(lotSize - gateWidth) / 4, (lotSize - gateWidth) / 4].map((x, i) => (
          <mesh key={`front-left-post-${i}`} position={[x, 0, 0]} castShadow material={postMaterial}>
            <cylinderGeometry args={[0.1, 0.1, fenceHeight + 0.5, 8]} />
          </mesh>
        ))}
      </group>

      {/* Front fence - right section (after gate) */}
      <group position={[(lotSize - gateWidth) / 4 + gateWidth / 2, fenceHeight / 2, lotSize / 2]}>
        <mesh castShadow material={fenceMaterial}>
          <boxGeometry args={[(lotSize - gateWidth) / 2, fenceHeight, 0.1]} />
        </mesh>
        {/* Posts */}
        {[-(lotSize - gateWidth) / 4, (lotSize - gateWidth) / 4].map((x, i) => (
          <mesh key={`front-right-post-${i}`} position={[x, 0, 0]} castShadow material={postMaterial}>
            <cylinderGeometry args={[0.1, 0.1, fenceHeight + 0.5, 8]} />
          </mesh>
        ))}
      </group>

      {/* Gate posts at opening */}
      <mesh position={[-gateWidth / 2, fenceHeight / 2 + 0.25, lotSize / 2]} castShadow material={postMaterial}>
        <cylinderGeometry args={[0.15, 0.15, fenceHeight + 1, 8]} />
      </mesh>
      <mesh position={[gateWidth / 2, fenceHeight / 2 + 0.25, lotSize / 2]} castShadow material={postMaterial}>
        <cylinderGeometry args={[0.15, 0.15, fenceHeight + 1, 8]} />
      </mesh>

      {/* Open gate (swung to the left side) */}
      <group position={[-gateWidth / 2, fenceHeight / 2, lotSize / 2 + 4]} rotation={[0, -Math.PI / 2.5, 0]}>
        <mesh castShadow material={fenceMaterial}>
          <boxGeometry args={[gateWidth, fenceHeight, 0.1]} />
        </mesh>
        {/* Gate frame */}
        <mesh position={[0, fenceHeight / 2 + 0.1, 0]} castShadow material={postMaterial}>
          <boxGeometry args={[gateWidth + 0.2, 0.15, 0.15]} />
        </mesh>
        <mesh position={[0, -fenceHeight / 2 - 0.1, 0]} castShadow material={postMaterial}>
          <boxGeometry args={[gateWidth + 0.2, 0.15, 0.15]} />
        </mesh>
      </group>

      {/* Corner posts (thicker) */}
      <mesh position={[-lotSize / 2, fenceHeight / 2 + 0.25, -lotSize / 2]} castShadow material={postMaterial}>
        <cylinderGeometry args={[0.15, 0.15, fenceHeight + 1, 8]} />
      </mesh>
      <mesh position={[lotSize / 2, fenceHeight / 2 + 0.25, -lotSize / 2]} castShadow material={postMaterial}>
        <cylinderGeometry args={[0.15, 0.15, fenceHeight + 1, 8]} />
      </mesh>
      <mesh position={[-lotSize / 2, fenceHeight / 2 + 0.25, lotSize / 2]} castShadow material={postMaterial}>
        <cylinderGeometry args={[0.15, 0.15, fenceHeight + 1, 8]} />
      </mesh>
      <mesh position={[lotSize / 2, fenceHeight / 2 + 0.25, lotSize / 2]} castShadow material={postMaterial}>
        <cylinderGeometry args={[0.15, 0.15, fenceHeight + 1, 8]} />
      </mesh>
    </group>
  );
}
