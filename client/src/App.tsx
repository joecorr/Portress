import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import "@fontsource/inter";
import Scene from "./components/Scene";
import ControlsOverlay from "./components/UI/ControlsOverlay";
import "./index.css";

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#000' }}>
      <Canvas
        shadows
        camera={{
          position: [15, 10, 15],
          fov: 35,
          near: 0.1,
          far: 1000
        }}
        gl={{
          antialias: false, // Disabled for post-processing
          powerPreference: "high-performance",
          alpha: false
        }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
      <ControlsOverlay />
    </div>
  );
}

export default App;
