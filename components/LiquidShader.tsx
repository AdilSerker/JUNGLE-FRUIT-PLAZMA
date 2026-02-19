import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BlobData, SimulationConfig } from '../types';
import { MAX_BLOBS } from '../constants';

// Vertex Shader: Renders a Fullscreen Quad in NDC space
// ensuring the shader always covers the entire viewport.
const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Map plane vertices (-0.5 to 0.5) to Clip Space (-1.0 to 1.0)
    // effectively ignoring the camera's projection/view matrices for the geometry itself
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  
  // Camera Uniforms
  uniform vec3 uCameraPos;
  uniform mat4 uCameraWorldMatrix;
  uniform float uTanHalfFov;
  uniform float uRotationAngle;

  uniform vec4 uBlobData[${MAX_BLOBS}]; 
  uniform int uBlobTypes[${MAX_BLOBS}]; 
  uniform int uBlobCount;
  uniform float uSmoothness;

  // Material Uniforms
  uniform float uIOR;
  uniform float uShininess;
  uniform float uReflectivity;
  uniform float uDensity;
  uniform bool uIsTransparent;
  uniform float uFresnelPower;

  uniform vec3 uPaletteStart[6];
  uniform vec3 uPaletteEnd[6];
  
  varying vec2 vUv;

  const int MAX_STEPS = 80; 
  const float MAX_DIST = 60.0; // Increased render distance
  const float SURF_DIST = 0.005;

  // --- SDF Utils ---
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  // --- SDF Map ---
  float map(vec3 p) {
    float d = 100.0;
    
    for (int i = 0; i < ${MAX_BLOBS}; i++) {
      if (i >= uBlobCount) break;
      vec3 pos = uBlobData[i].xyz;
      float r = uBlobData[i].w;
      float sphereDist = length(p - pos) - r;
      
      if (i == 0) {
        d = sphereDist;
      } else {
        d = smin(d, sphereDist, uSmoothness);
      }
    }
    return d;
  }

  vec3 calcNormal(vec3 p) {
    const float eps = 0.001; 
    vec2 e = vec2(eps, 0.0);
    return normalize(vec3(
      map(p + e.xyy) - map(p - e.xyy),
      map(p + e.yxy) - map(p - e.yxy),
      map(p + e.yyx) - map(p - e.yyx)
    ));
  }

  // Calculate Weighted Color Parameters based on proximity to blobs
  void getMaterialParams(vec3 p, out vec3 colStart, out vec3 colEnd) {
    vec3 totalStart = vec3(0.0);
    vec3 totalEnd = vec3(0.0);
    float totalWeight = 0.0;
    
    for (int i = 0; i < ${MAX_BLOBS}; i++) {
      if (i >= uBlobCount) break;
      
      vec3 bPos = uBlobData[i].xyz;
      float dist = length(p - bPos);
      
      // Inverse square falloff for mixing colors
      float w = 1.0 / (pow(dist, 2.0) + 0.01);
      
      int type = uBlobTypes[i];
      totalStart += uPaletteStart[type] * w;
      totalEnd += uPaletteEnd[type] * w;
      totalWeight += w;
    }
    
    colStart = totalStart / max(totalWeight, 0.001);
    colEnd = totalEnd / max(totalWeight, 0.001);
  }

  float raymarch(vec3 ro, vec3 rd, float side) {
    float dO = 0.0;
    for(int i = 0; i < MAX_STEPS; i++) {
      vec3 p = ro + rd * dO;
      float dS = map(p) * side;
      dO += dS;
      if(abs(dS) < SURF_DIST || dO > MAX_DIST) break;
    }
    return dO;
  }

  void main() {
    vec2 uv = vUv * 2.0 - 1.0;

    // Apply aspect ratio FIRST so the screen shape is baked in before rotation.
    // This prevents squishing when rotated 90°/270° — the aspect-corrected space
    // is then rotated uniformly, so pixels remain square from the camera's perspective.
    float aspect = uResolution.x / uResolution.y;
    uv.x *= aspect;

    // Rotate in aspect-corrected space
    float cosA = cos(uRotationAngle);
    float sinA = sin(uRotationAngle);
    uv = vec2(cosA * uv.x + sinA * uv.y, -sinA * uv.x + cosA * uv.y);

    // --- 3D Camera Ray Generation ---
    // Aspect already applied — use uv directly (no extra * aspect here)
    vec3 dirCamera = normalize(vec3(uv.x * uTanHalfFov, uv.y * uTanHalfFov, -1.0));
    
    // Transform to World Space
    vec3 rd = normalize((uCameraWorldMatrix * vec4(dirCamera, 0.0)).xyz);
    vec3 ro = uCameraPos;
    
    vec3 finalColor = vec3(0.0); // Black background default

    // --- Trace to Surface ---
    float t1 = raymarch(ro, rd, 1.0);
    
    if (t1 < MAX_DIST) {
      vec3 p1 = ro + rd * t1;
      vec3 n1 = calcNormal(p1);
      vec3 viewDir = normalize(ro - p1);
      
      // Get colors for this point on the surface
      vec3 colStart, colEnd;
      getMaterialParams(p1, colStart, colEnd);
      
      // Lighting Vectors (Fixed light source for now, or could rotate with camera)
      vec3 lightPos = vec3(10.0, 10.0, 10.0);
      vec3 lightDir = normalize(lightPos - p1);
      vec3 halfDir = normalize(lightDir + viewDir);

      // Fresnel Term
      float NdotV = max(dot(viewDir, n1), 0.0);
      float fresnelBase = 1.0 - NdotV;
      float fresnel = pow(fresnelBase, uFresnelPower); 

      // Specular Highlight
      float spec = pow(max(dot(n1, halfDir), 0.0), uShininess);
      vec3 specularColor = vec3(1.0) * spec * uReflectivity;

      if (uIsTransparent) {
         // --- LIQUID / GLASS MODE ---
         vec3 bodyColor = colStart * uDensity; 
         vec3 rimColor = colEnd * fresnel * uReflectivity;
         finalColor = bodyColor + rimColor + specularColor;

      } else {
         // --- SOLID / PLASTIC MODE ---
         float gradientFactor = smoothstep(0.1, 0.9, fresnelBase); 
         vec3 surfColor = mix(colStart, colEnd, gradientFactor);
         float diff = max(dot(n1, lightDir), 0.0);
         finalColor = surfColor;
         finalColor *= (0.6 + 0.4 * diff); 
         finalColor += specularColor;     
      }
    } 
    
    // Tone Mapping
    finalColor = finalColor / (finalColor + vec3(1.0)); 
    finalColor = pow(finalColor, vec3(1.0/2.2)); 

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

interface LiquidShaderProps {
  blobs: BlobData[];
  configRef: React.MutableRefObject<SimulationConfig>;
  rotationAngleRef: React.MutableRefObject<number>;
}

// Explicitly type these variables as any to bypass "IntrinsicElements" TS errors
// that occur in some environments where JSX namespaces aren't set up for Three.js
const Mesh = 'mesh' as any;
const PlaneGeometry = 'planeGeometry' as any;
const ShaderMaterial = 'shaderMaterial' as any;

export const LiquidShader: React.FC<LiquidShaderProps> = ({ blobs, configRef, rotationAngleRef }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  // We don't rely on viewport for geometry size anymore since we use a fullscreen quad in vertex shader
  // But we need useThree to access the camera data
  const { size } = useThree();

  const blobData = useMemo(() => new Float32Array(MAX_BLOBS * 4), []);
  const blobTypes = useMemo(() => new Int32Array(MAX_BLOBS), []);

  const paletteStart = useMemo(() => [
    new THREE.Color(), new THREE.Color(), new THREE.Color(), 
    new THREE.Color(), new THREE.Color(), new THREE.Color()
  ], []);
  
  const paletteEnd = useMemo(() => [
    new THREE.Color(), new THREE.Color(), new THREE.Color(),
    new THREE.Color(), new THREE.Color(), new THREE.Color()
  ], []);

  useFrame((state) => {
    if (materialRef.current) {
      const conf = configRef.current;
      
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      materialRef.current.uniforms.uRotationAngle.value = rotationAngleRef.current * (Math.PI / 180);
      
      // Update Resolution
      materialRef.current.uniforms.uResolution.value.set(state.size.width, state.size.height);
      
      // Update Camera Data
      const cam = state.camera as THREE.PerspectiveCamera;
      
      // FIX: Force matrix update to sync with CameraRig changes from this frame
      // This eliminates the "jitter" caused by using a stale world matrix with a new position
      cam.updateMatrixWorld();
      
      materialRef.current.uniforms.uCameraPos.value.copy(cam.position);
      materialRef.current.uniforms.uCameraWorldMatrix.value.copy(cam.matrixWorld);
      
      // Calculate tan(FOV/2) for ray generation
      // Three.js FOV is vertical and in degrees
      materialRef.current.uniforms.uTanHalfFov.value = Math.tan(THREE.MathUtils.degToRad(cam.fov) * 0.5);

      const totalPairs = conf.typeCounts[0] + conf.typeCounts[1] + conf.typeCounts[2];
      const activeCount = Math.min(totalPairs * 2, MAX_BLOBS);

      for (let i = 0; i < MAX_BLOBS; i++) {
        if (i < blobs.length) {
          blobData[i * 4] = blobs[i].position[0];
          blobData[i * 4 + 1] = blobs[i].position[1];
          blobData[i * 4 + 2] = blobs[i].position[2];
          blobData[i * 4 + 3] = blobs[i].radius;
          blobTypes[i] = blobs[i].type;
        } else {
           blobData[i * 4] = 1000.0;
           blobData[i * 4 + 1] = 1000.0;
           blobData[i * 4 + 2] = 1000.0;
           blobData[i * 4 + 3] = 0.0;
           blobTypes[i] = 0;
        }
      }
      
      materialRef.current.uniforms.uBlobData.value = blobData;
      materialRef.current.uniforms.uBlobTypes.value = blobTypes;
      materialRef.current.uniforms.uBlobCount.value = activeCount;
      
      // USE REFS for smooth interpolation
      materialRef.current.uniforms.uSmoothness.value = conf.smoothness;
      
      // Update Material Uniforms from REF
      materialRef.current.uniforms.uIOR.value = conf.material.ior;
      materialRef.current.uniforms.uShininess.value = conf.material.shininess;
      materialRef.current.uniforms.uReflectivity.value = conf.material.reflectivity;
      materialRef.current.uniforms.uDensity.value = conf.material.density;
      materialRef.current.uniforms.uIsTransparent.value = conf.material.isTransparent;
      materialRef.current.uniforms.uFresnelPower.value = conf.material.fresnelPower;

      // Update Palette from REF (Smooth Color Transition)
      for(let i=0; i<6; i++) {
          // @ts-ignore
          const p = conf.palette[i];
          if (p) {
            paletteStart[i].set(p.start);
            paletteEnd[i].set(p.end);
          }
      }
    }
  });

  // Initial uniforms - values will be overwritten in useFrame by configRef immediately
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uRotationAngle: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) }, 
    
    // Camera Uniforms
    uCameraPos: { value: new THREE.Vector3() },
    uCameraWorldMatrix: { value: new THREE.Matrix4() },
    uTanHalfFov: { value: 0.5 },

    uBlobData: { value: blobData },
    uBlobTypes: { value: blobTypes },
    uBlobCount: { value: 20 },
    uSmoothness: { value: 1.0 },
    uPaletteStart: { value: paletteStart },
    uPaletteEnd: { value: paletteEnd },
    
    // Material Uniforms
    uIOR: { value: 1.2 },
    uShininess: { value: 80.0 },
    uReflectivity: { value: 2.5 },
    uDensity: { value: 0.4 },
    uIsTransparent: { value: false },
    uFresnelPower: { value: 2.0 },
  }), [blobData, blobTypes, paletteStart, paletteEnd]); 

  return (
    // Frustum culled false is critical because the vertex shader flattens the geometry to screen space
    // and might otherwise be culled if the original mesh bounds are outside view
    <Mesh frustumCulled={false}>
      <PlaneGeometry args={[2, 2]} /> 
      <ShaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={false}
        depthWrite={false}
      />
    </Mesh>
  );
};