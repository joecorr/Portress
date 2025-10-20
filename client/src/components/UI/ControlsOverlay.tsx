import { useState, useEffect } from "react";
import { Card } from "../ui/card";

export default function ControlsOverlay() {
  const [showControls, setShowControls] = useState(true);
  const [postProcessingEnabled, setPostProcessingEnabled] = useState(true);
  const [fps, setFps] = useState(60);

  // Simple FPS counter
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    
    const updateFPS = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime + 1000) {
        setFps(Math.round(frameCount * 1000 / (currentTime - lastTime)));
        frameCount = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(updateFPS);
    };
    
    const rafId = requestAnimationFrame(updateFPS);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const togglePostProcessing = () => {
    const newState = !postProcessingEnabled;
    setPostProcessingEnabled(newState);
    
    // Dispatch custom event for Scene component
    window.dispatchEvent(new CustomEvent('togglePostProcessing', {
      detail: { enabled: newState }
    }));
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setShowControls(!showControls)}
        className="fixed top-4 right-4 z-50 bg-black/80 text-white px-4 py-2 rounded-lg border border-white/20 hover:bg-black/90 transition-colors"
      >
        {showControls ? "Hide" : "Show"} Controls
      </button>

      {/* Controls Panel */}
      {showControls && (
        <div className="fixed top-4 left-4 z-40 space-y-4">
          {/* Main Controls Card */}
          <Card className="bg-black/90 border border-white/20 p-6 text-white backdrop-blur-sm">
            <h2 className="text-xl font-bold mb-4 border-b border-white/20 pb-2">
              Noir Tractor Trailer
            </h2>
            
            <div className="space-y-3">
              <div className="text-sm">
                <h3 className="font-semibold mb-2 text-white/80">Camera Controls:</h3>
                <ul className="space-y-1 text-white/60">
                  <li>• <span className="text-white">Left Click + Drag</span> - Rotate view</li>
                  <li>• <span className="text-white">Right Click + Drag</span> - Pan camera</li>
                  <li>• <span className="text-white">Mouse Wheel</span> - Zoom in/out</li>
                </ul>
              </div>

              <div className="border-t border-white/20 pt-3">
                <h3 className="font-semibold mb-2 text-white/80">Noir Effects:</h3>
                <button
                  onClick={togglePostProcessing}
                  className={`w-full px-4 py-2 rounded-md transition-colors ${
                    postProcessingEnabled
                      ? "bg-white text-black hover:bg-white/90"
                      : "bg-white/20 text-white hover:bg-white/30"
                  }`}
                >
                  {postProcessingEnabled ? "Disable" : "Enable"} Post-Processing
                </button>
                <p className="text-xs text-white/50 mt-2">
                  {postProcessingEnabled 
                    ? "B&W Conversion, Film Grain & Vignette Active"
                    : "Viewing raw 3D render"
                  }
                </p>
              </div>
            </div>
          </Card>

          {/* Performance Stats Card */}
          <Card className="bg-black/90 border border-white/20 p-4 text-white backdrop-blur-sm">
            <h3 className="text-sm font-semibold mb-2 text-white/80">Performance</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-white/60">FPS:</span>
                <span className={fps >= 55 ? "text-green-400" : fps >= 30 ? "text-yellow-400" : "text-red-400"}>
                  {fps}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Renderer:</span>
                <span className="text-white">WebGL</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Post-FX:</span>
                <span className="text-white">
                  {postProcessingEnabled ? "3 Passes" : "Off"}
                </span>
              </div>
            </div>
          </Card>

          {/* Aesthetic Info Card */}
          <Card className="bg-black/90 border border-white/20 p-4 text-white backdrop-blur-sm">
            <h3 className="text-sm font-semibold mb-2 text-white/80">Noir Aesthetic</h3>
            <ul className="space-y-1 text-xs text-white/60">
              <li>✓ High-contrast B&W conversion</li>
              <li>✓ Dramatic directional lighting</li>
              <li>✓ Film grain texture overlay</li>
              <li>✓ Vignette edge darkening</li>
              <li>✓ Hard shadow mapping</li>
            </ul>
          </Card>
        </div>
      )}
    </>
  );
}
