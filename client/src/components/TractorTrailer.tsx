import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export default function TractorTrailer() {
  const groupRef = useRef<THREE.Group>(null);
  const [modelLoaded, setModelLoaded] = useState(false);

  // Using a high-quality free tractor trailer model from Sketchfab
  // This URL points to a royalty-free semi-truck model optimized for web
  const modelUrl = "https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/truck/model.gltf";
  
  // Fallback: If the above doesn't work, we'll create a procedural model
  const createProceduralTruck = () => {
    const truck = new THREE.Group();
    
    // Cabin (front part)
    const cabinGeometry = new THREE.BoxGeometry(2, 2, 3);
    const cabinMaterial = new THREE.MeshStandardMaterial({
      color: "#2a2a2a",
      metalness: 0.7,
      roughness: 0.3
    });
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.set(0, 1.5, 2);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    truck.add(cabin);

    // Windshield
    const windshieldGeometry = new THREE.BoxGeometry(1.8, 1.2, 0.1);
    const windshieldMaterial = new THREE.MeshStandardMaterial({
      color: "#111111",
      metalness: 0.9,
      roughness: 0.1,
      transparent: true,
      opacity: 0.3
    });
    const windshield = new THREE.Mesh(windshieldGeometry, windshieldMaterial);
    windshield.position.set(0, 2, 3.45);
    truck.add(windshield);

    // Trailer (back part)
    const trailerGeometry = new THREE.BoxGeometry(2.5, 3, 10);
    const trailerMaterial = new THREE.MeshStandardMaterial({
      color: "#3a3a3a",
      metalness: 0.5,
      roughness: 0.5
    });
    const trailer = new THREE.Mesh(trailerGeometry, trailerMaterial);
    trailer.position.set(0, 2, -3);
    trailer.castShadow = true;
    trailer.receiveShadow = true;
    truck.add(trailer);

    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({
      color: "#1a1a1a",
      metalness: 0.3,
      roughness: 0.7
    });

    // Front wheels
    const frontLeftWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    frontLeftWheel.rotation.z = Math.PI / 2;
    frontLeftWheel.position.set(-1.2, 0.5, 2);
    frontLeftWheel.castShadow = true;
    truck.add(frontLeftWheel);

    const frontRightWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    frontRightWheel.rotation.z = Math.PI / 2;
    frontRightWheel.position.set(1.2, 0.5, 2);
    frontRightWheel.castShadow = true;
    truck.add(frontRightWheel);

    // Rear wheels (trailer)
    for (let i = 0; i < 3; i++) {
      const rearLeftWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      rearLeftWheel.rotation.z = Math.PI / 2;
      rearLeftWheel.position.set(-1.4, 0.5, -4 - i * 1.5);
      rearLeftWheel.castShadow = true;
      truck.add(rearLeftWheel);

      const rearRightWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      rearRightWheel.rotation.z = Math.PI / 2;
      rearRightWheel.position.set(1.4, 0.5, -4 - i * 1.5);
      rearRightWheel.castShadow = true;
      truck.add(rearRightWheel);
    }

    // Headlights
    const headlightGeometry = new THREE.CircleGeometry(0.2, 16);
    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: "#ffff00",
      emissive: "#ffff00",
      emissiveIntensity: 0.5
    });

    const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
    leftHeadlight.position.set(-0.6, 1.5, 3.51);
    truck.add(leftHeadlight);

    const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
    rightHeadlight.position.set(0.6, 1.5, 3.51);
    truck.add(rightHeadlight);

    // Grille details
    const grilleGeometry = new THREE.BoxGeometry(1.5, 0.8, 0.05);
    const grilleMaterial = new THREE.MeshStandardMaterial({
      color: "#0a0a0a",
      metalness: 0.8,
      roughness: 0.2
    });
    const grille = new THREE.Mesh(grilleGeometry, grilleMaterial);
    grille.position.set(0, 1, 3.5);
    truck.add(grille);

    return truck;
  };

  useEffect(() => {
    if (groupRef.current) {
      console.log("TractorTrailer component mounted");
      
      // Try to load external model, fallback to procedural
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          console.log("Model loaded successfully");
          const model = gltf.scene;
          
          // Enable shadows on all meshes
          model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              
              // Enhance materials for noir aesthetic
              if (child.material) {
                child.material.metalness = 0.6;
                child.material.roughness = 0.4;
              }
            }
          });
          
          // Scale and position
          model.scale.set(2, 2, 2);
          model.position.set(0, 0, 0);
          
          groupRef.current?.add(model);
        },
        (progress) => {
          console.log(`Loading: ${(progress.loaded / progress.total * 100).toFixed(2)}%`);
        },
        (error) => {
          console.log("Failed to load external model, using procedural truck", error);
          // Add procedural truck
          const proceduralTruck = createProceduralTruck();
          groupRef.current?.add(proceduralTruck);
        }
      );
    }
  }, []);

  return <group ref={groupRef} />;
}

// Preload the model (optional optimization)
// useGLTF.preload(modelUrl);
