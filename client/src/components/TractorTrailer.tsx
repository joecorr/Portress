import { useGLTF } from "@react-three/drei";
import { useEffect } from "react";
import * as THREE from "three";

export default function TractorTrailer() {
  // Load the high-quality custom-generated noir tractor trailer
  const { scene } = useGLTF("/models/noir-tractor-trailer.glb");

  useEffect(() => {
    if (scene) {
      console.log("Noir tractor trailer model loaded successfully");
      
      // Enable shadows and optimize materials for noir aesthetic
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          
          // Enhance materials for dramatic noir lighting
          if (child.material) {
            // Ensure materials respond well to lighting
            if (Array.isArray(child.material)) {
              child.material.forEach(mat => {
                if (mat instanceof THREE.MeshStandardMaterial) {
                  // Enhance metallic surfaces for chrome and metal details
                  mat.metalness = Math.min(mat.metalness + 0.3, 1.0);
                  mat.roughness = Math.max(mat.roughness - 0.2, 0.1);
                  // Boost any existing environment reflections
                  mat.envMapIntensity = 1.5;
                }
              });
            } else if (child.material instanceof THREE.MeshStandardMaterial) {
              child.material.metalness = Math.min(child.material.metalness + 0.3, 1.0);
              child.material.roughness = Math.max(child.material.roughness - 0.2, 0.1);
              child.material.envMapIntensity = 1.5;
            }
          }
        }
      });
      
      console.log("Tractor trailer optimized for noir cinematography");
    }
  }, [scene]);

  return (
    <group>
      <primitive 
        object={scene} 
        scale={2.5}
        position={[0, 0, 0]}
        rotation={[0, Math.PI * 0.75, 0]}
      />
    </group>
  );
}

// Preload the model for better performance
useGLTF.preload("/models/noir-tractor-trailer.glb");
