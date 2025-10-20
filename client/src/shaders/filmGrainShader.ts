import * as THREE from "three";

/**
 * Film Grain Shader
 * Adds animated vintage film grain texture
 * Creates temporal noise that changes each frame for authentic film look
 */
export const filmGrainShader = {
  uniforms: {
    tDiffuse: { value: null },
    u_time: { value: 0.0 },
    grainIntensity: { value: 0.12 },
    grainScale: { value: 2.5 }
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
    uniform float u_time;
    uniform float grainIntensity;
    uniform float grainScale;
    varying vec2 vUv;
    
    // Pseudo-random noise function
    float random(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233)) + u_time) * 43758.5453);
    }
    
    // Multi-octave noise for more realistic grain
    float noise(vec2 uv) {
      vec2 scaledUv = uv * grainScale;
      float grain = 0.0;
      
      // Layer multiple noise frequencies
      grain += random(scaledUv) * 0.5;
      grain += random(scaledUv * 2.0) * 0.25;
      grain += random(scaledUv * 4.0) * 0.125;
      grain += random(scaledUv * 8.0) * 0.0625;
      
      return grain;
    }
    
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      
      // Generate film grain
      float grain = noise(vUv);
      
      // Center grain around 0 (-0.5 to 0.5) and apply intensity
      grain = (grain - 0.5) * grainIntensity;
      
      // Add grain to image
      vec3 grainedColor = texel.rgb + vec3(grain);
      
      // Preserve luminance while adding grain for more natural look
      float originalLuminance = dot(texel.rgb, vec3(0.2126, 0.7152, 0.0722));
      float grainedLuminance = dot(grainedColor, vec3(0.2126, 0.7152, 0.0722));
      float luminanceDiff = originalLuminance - grainedLuminance;
      grainedColor += vec3(luminanceDiff * 0.5);
      
      gl_FragColor = vec4(grainedColor, texel.a);
    }
  `
};
