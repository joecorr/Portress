import { useState, useEffect } from "react";
import { Card } from "../ui/card";

const VEHICLE_NAMES = ["Milk Truck", "Delivery Truck", "Pickup", "Semi Truck"];

export default function ControlsOverlay() {
  const [showControls, setShowControls] = useState(true);
  const [postProcessingEnabled, setPostProcessingEnabled] = useState(true);
  const [blackAndWhite, setBlackAndWhite] = useState(true);
  const [filmGrain, setFilmGrain] = useState(true);
  const [vignette, setVignette] = useState(true);
  const [fps, setFps] = useState(60);
  const [selectedVehicle, setSelectedVehicle] = useState<number | null>(null);
  const [vehicleStates, setVehicleStates] = useState<string[]>(
    VEHICLE_NAMES.map(() => "parked")
  );
  const [trailerAttached, setTrailerAttached] = useState<boolean[]>(
    VEHICLE_NAMES.map(() => false)
  );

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

  useEffect(() => {
    const handleMissionComplete = (e: CustomEvent) => {
      const vehicleIndex = e.detail.vehicleIndex;
      setVehicleStates(prev => {
        const newStates = [...prev];
        newStates[vehicleIndex] = "parked";
        return newStates;
      });
    };

    window.addEventListener('missionCompleted', handleMissionComplete as EventListener);
    return () => window.removeEventListener('missionCompleted', handleMissionComplete as EventListener);
  }, []);

  const togglePostProcessing = () => {
    const newState = !postProcessingEnabled;
    setPostProcessingEnabled(newState);
    
    // Dispatch custom event for Scene component
    window.dispatchEvent(new CustomEvent('togglePostProcessing', {
      detail: { 
        enabled: newState,
        blackAndWhite: newState ? blackAndWhite : false,
        filmGrain: newState ? filmGrain : false,
        vignette: newState ? vignette : false
      }
    }));
  };

  const updateEffectSettings = (bw: boolean, grain: boolean, vig: boolean) => {
    window.dispatchEvent(new CustomEvent('togglePostProcessing', {
      detail: { 
        enabled: postProcessingEnabled,
        blackAndWhite: bw,
        filmGrain: grain,
        vignette: vig
      }
    }));
  };

  const sendOnMission = () => {
    if (selectedVehicle === null) return;
    
    // Update vehicle state
    const newStates = [...vehicleStates];
    newStates[selectedVehicle] = "on_mission";
    setVehicleStates(newStates);
    
    // Dispatch event to Scene
    window.dispatchEvent(new CustomEvent('startMission', {
      detail: { vehicleIndex: selectedVehicle }
    }));
    
    setSelectedVehicle(null);
  };

  const toggleTrailer = (vehicleIndex: number) => {
    const newAttached = !trailerAttached[vehicleIndex];
    setTrailerAttached(prev => {
      const newStates = [...prev];
      newStates[vehicleIndex] = newAttached;
      return newStates;
    });
    
    window.dispatchEvent(new CustomEvent('toggleTrailer', {
      detail: { vehicleIndex, attach: newAttached }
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
                  className={`w-full px-4 py-2 rounded-md transition-colors mb-3 ${
                    postProcessingEnabled
                      ? "bg-white text-black hover:bg-white/90"
                      : "bg-white/20 text-white hover:bg-white/30"
                  }`}
                >
                  {postProcessingEnabled ? "Disable All" : "Enable All"}
                </button>
                
                {postProcessingEnabled && (
                  <div className="space-y-2 pl-2 border-l-2 border-white/20">
                    <label className="flex items-center justify-between text-sm cursor-pointer">
                      <span className="text-white/70">Black & White</span>
                      <input
                        type="checkbox"
                        checked={blackAndWhite}
                        onChange={(e) => {
                          const newVal = e.target.checked;
                          setBlackAndWhite(newVal);
                          updateEffectSettings(newVal, filmGrain, vignette);
                        }}
                        className="w-4 h-4"
                      />
                    </label>
                    <label className="flex items-center justify-between text-sm cursor-pointer">
                      <span className="text-white/70">Film Grain</span>
                      <input
                        type="checkbox"
                        checked={filmGrain}
                        onChange={(e) => {
                          const newVal = e.target.checked;
                          setFilmGrain(newVal);
                          updateEffectSettings(blackAndWhite, newVal, vignette);
                        }}
                        className="w-4 h-4"
                      />
                    </label>
                    <label className="flex items-center justify-between text-sm cursor-pointer">
                      <span className="text-white/70">Vignette</span>
                      <input
                        type="checkbox"
                        checked={vignette}
                        onChange={(e) => {
                          const newVal = e.target.checked;
                          setVignette(newVal);
                          updateEffectSettings(blackAndWhite, filmGrain, newVal);
                        }}
                        className="w-4 h-4"
                      />
                    </label>
                  </div>
                )}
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

          {/* Mission Control Card */}
          <Card className="bg-black/90 border border-white/20 p-4 text-white backdrop-blur-sm">
            <h3 className="text-sm font-semibold mb-3 text-white/80 border-b border-white/20 pb-2">
              Mission Control
            </h3>
            
            <div className="space-y-2 mb-3">
              {VEHICLE_NAMES.map((name, idx) => (
                <div key={idx} className="space-y-1">
                  <button
                    onClick={() => vehicleStates[idx] === "parked" && setSelectedVehicle(idx)}
                    disabled={vehicleStates[idx] !== "parked"}
                    className={`w-full px-3 py-2 rounded text-left text-xs transition-colors ${
                      vehicleStates[idx] === "on_mission"
                        ? "bg-green-900/50 text-green-400 cursor-not-allowed"
                        : selectedVehicle === idx
                        ? "bg-white text-black"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{name}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded ${
                        vehicleStates[idx] === "parked" 
                          ? "bg-gray-700 text-gray-300"
                          : "bg-green-700 text-green-200"
                      }`}>
                        {vehicleStates[idx] === "parked" ? "PARKED" : "ON MISSION"}
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => toggleTrailer(idx)}
                    className={`w-full px-2 py-1 rounded text-[10px] transition-colors ${
                      trailerAttached[idx]
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-white/10 text-white/60 hover:bg-white/20"
                    }`}
                  >
                    {trailerAttached[idx] ? "✓ Trailer Attached" : "Attach Trailer"}
                  </button>
                </div>
              ))}
            </div>
            
            <button
              onClick={sendOnMission}
              disabled={selectedVehicle === null}
              className={`w-full px-4 py-3 rounded-md font-semibold transition-colors ${
                selectedVehicle !== null
                  ? "bg-white text-black hover:bg-white/90"
                  : "bg-white/20 text-white/40 cursor-not-allowed"
              }`}
            >
              Send on Autonomous Mission
            </button>
            
            <p className="text-[10px] text-white/50 mt-2 text-center">
              Navigate port grounds and avoid pallet obstacles
            </p>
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
