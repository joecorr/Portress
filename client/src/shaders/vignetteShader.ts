import * as THREE from "three";

/**
 * Vignette Shader
 * Darkens edges of the frame to focus attention on center
 * Classic noir cinematography technique
 */
export const vignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    vignetteStrength: { value: 0.65 },
    vignetteFalloff: { value: 0.4 },
    vignetteColor: { value: new THREE.Color(0x000000) }
  },

  vertexShader: `
    varying vec2 vUv;
    
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float vignetteStrength;
    uniform float vignetteFalloff;
    uniform vec3 vignetteColor;
    varying vec2 vUv;
    
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      
      // Calculate distance from center (0.5, 0.5)
      vec2 center = vUv - 0.5;
      float dist = length(center);
      
      // Create smooth vignette gradient
      // Using smoothstep for smooth falloff from center to edges
      float vignette = smoothstep(vignetteFalloff, vignetteFalloff - vignetteStrength, dist);
      
      // Additional power function for more dramatic effect
      vignette = pow(vignette, 0.8);
      
      // Mix original color with vignette color based on distance
      vec3 finalColor = mix(vignetteColor, texel.rgb, vignette);
      
      gl_FragColor = vec4(finalColor, texel.a);
    }
  `
};
