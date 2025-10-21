import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, RenderPass, ShaderPass } from "three/examples/jsm/Addons.js";
import { blackWhiteShader } from "../shaders/blackWhiteShader";
import { filmGrainShader } from "../shaders/filmGrainShader";
import { vignetteShader } from "../shaders/vignetteShader";

interface NoirPostProcessingProps {
  blackAndWhite: boolean;
  filmGrain: boolean;
  vignette: boolean;
}

export default function NoirPostProcessing({ 
  blackAndWhite, 
  filmGrain, 
  vignette 
}: NoirPostProcessingProps) {
  const { gl, scene, camera, size } = useThree();
  const composerRef = useRef<EffectComposer | null>(null);

  // Create shader passes
  const passes = useMemo(() => {
    return {
      bw: new ShaderPass(blackWhiteShader),
      grain: new ShaderPass(filmGrainShader),
      vignette: new ShaderPass(vignetteShader)
    };
  }, []);

  // Initialize composer
  useEffect(() => {
    const composer = new EffectComposer(gl);
    composer.setSize(size.width, size.height);
    
    // Add passes in order
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(passes.bw);
    composer.addPass(passes.grain);
    composer.addPass(passes.vignette);
    
    // Mark last pass to render to screen
    passes.vignette.renderToScreen = true;
    
    composerRef.current = composer;
    
    console.log("Noir post-processing initialized");
    
    return () => {
      composer.dispose();
    };
  }, [gl, scene, camera, passes, size]);

  // Handle resize
  useEffect(() => {
    if (composerRef.current) {
      composerRef.current.setSize(size.width, size.height);
    }
  }, [size]);

  // Update effect enabled states
  useEffect(() => {
    passes.bw.enabled = blackAndWhite;
    passes.grain.enabled = filmGrain;
    passes.vignette.enabled = vignette;
  }, [blackAndWhite, filmGrain, vignette, passes]);

  // Render with composer
  useFrame(() => {
    if (composerRef.current) {
      // Update time uniform for animated grain
      passes.grain.uniforms.u_time.value += 0.016;
      composerRef.current.render();
    }
  }, 1); // Priority 1 to render after scene updates

  return null;
}
