import * as THREE from "three";

/**
 * Black & White Conversion Shader
 * Converts color scene to high-contrast grayscale
 * with adjustable brightness and contrast for noir aesthetic
 */
export const blackWhiteShader = {
  uniforms: {
    tDiffuse: { value: null },
    contrast: { value: 1.8 },
    brightness: { value: -0.05 }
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
    uniform float contrast;
    uniform float brightness;
    varying vec2 vUv;
    
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      
      // Luminance-based grayscale conversion
      // Using standard RGB to grayscale weights (Rec. 709)
      float gray = dot(texel.rgb, vec3(0.2126, 0.7152, 0.0722));
      
      // Apply high contrast adjustment
      // Center around 0.5, multiply by contrast, then re-center and add brightness
      gray = (gray - 0.5) * contrast + 0.5 + brightness;
      
      // Clamp to valid range
      gray = clamp(gray, 0.0, 1.0);
      
      // Output pure grayscale
      gl_FragColor = vec4(vec3(gray), texel.a);
    }
  `
};
