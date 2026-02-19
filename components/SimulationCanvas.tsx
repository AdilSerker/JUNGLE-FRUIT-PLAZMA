import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { LiquidShader } from './LiquidShader';
import { BlobData, SimulationConfig } from '../types';
import { BOUNDS, MAX_BLOBS } from '../constants';

// --- Shared Initialization Logic ---
const initBlobs = (): BlobData[] => {
  const blobs: BlobData[] = [];
  // Initialize full pool of blobs
  for (let i = 0; i < MAX_BLOBS; i++) {
    // Reduced spread to match tighter bounds
    const spreadX = 3.5; 
    const spreadY = 2.0;
    const spreadZ = 1.5;
    
    // Random start position
    const pos: [number, number, number] = [
        (Math.random() - 0.5) * spreadX * 2,
        (Math.random() - 0.5) * spreadY * 2,
        (Math.random() - 0.5) * spreadZ * 2
    ];

    const radius = 0.4 + Math.random() * 0.6;

    blobs.push({
      position: pos,
      // Start with 0 velocity as per request
      velocity: [0, 0, 0],
      radius: radius,
      originalRadius: radius,
      type: 0 // Will be assigned by Sync Logic
    });
  }
  return blobs;
};

interface CameraRigProps {
    configRef: React.MutableRefObject<SimulationConfig>;
}

const CameraRig: React.FC<CameraRigProps> = ({ configRef }) => {
  const angleRef = useRef(0);
  
  // FIX: Priority -1 forces camera to update BEFORE the shader reads the camera matrix.
  // This resolves the "jitter" visible during horizontal rotation.
  useFrame((state, delta) => {
    const config = configRef.current;
    
    angleRef.current += config.cameraRotationSpeed * delta;

    let finalDistance = config.cameraDistance;
    if (config.useCameraDistanceSine) {
        finalDistance += Math.sin(state.clock.elapsedTime * config.cameraDistanceSineSpeed) * config.cameraDistanceSineAmplitude;
    }

    state.camera.position.x = Math.sin(angleRef.current) * finalDistance;
    state.camera.position.z = Math.cos(angleRef.current) * finalDistance;
    state.camera.lookAt(0, 0, 0);
  }, -1);
  
  return null;
};

// Helper to calculate average volume in a frequency range
const getFrequencyRangeVolume = (
  data: Uint8Array, 
  minHz: number, 
  maxHz: number, 
  sampleRate: number
): number => {
  const nyquist = sampleRate / 2;
  const bufferLength = data.length;
  
  const startBin = Math.floor((minHz / nyquist) * bufferLength);
  const endBin = Math.floor((maxHz / nyquist) * bufferLength);
  
  let sum = 0;
  let count = 0;
  
  // Guard against out of bounds
  const safeStart = Math.max(0, startBin);
  const safeEnd = Math.min(bufferLength - 1, endBin);

  if (safeStart >= safeEnd) return 0;

  for (let i = safeStart; i <= safeEnd; i++) {
    sum += data[i];
    count++;
  }
  
  return count > 0 ? (sum / count) / 255.0 : 0;
};

interface PhysicsHandlerProps {
  config: SimulationConfig; // Still need prop for useEffect dependency (typeCounts)
  configRef: React.MutableRefObject<SimulationConfig>; // Ref for smooth physics loop
  blobs: BlobData[];
  analyser: AnalyserNode | null;
}

const PhysicsHandler: React.FC<PhysicsHandlerProps> = ({ config, configRef, blobs, analyser }) => {
  const dataArray = useMemo(() => new Uint8Array(analyser ? analyser.frequencyBinCount : 0), [analyser]);

  // Sync Blobs Types to Config Counts
  // This relies on the prop 'config' because type changes are discrete and usually set via UI or preset load.
  // Even during transition, if typeCounts interpolates, we might want to update this?
  // But typeCounts are integers conceptually. Let's assume prop update is enough for structure changes.
  useEffect(() => {
    const counts = config.typeCounts;
    let currentIndex = 0;

    // Helper to assign pairs
    const assignPairs = (typeIndex: number, pairCount: number) => {
      const matterType = typeIndex;
      const antiType = typeIndex + 3;
      
      for (let i = 0; i < pairCount; i++) {
        // Assign Matter
        if (currentIndex < blobs.length) {
          blobs[currentIndex].type = matterType;
          currentIndex++;
        }
        // Assign Anti-Matter
        if (currentIndex < blobs.length) {
          blobs[currentIndex].type = antiType;
          currentIndex++;
        }
      }
    };

    assignPairs(0, counts[0]);
    assignPairs(1, counts[1]);
    assignPairs(2, counts[2]);
    
    // Remaining blobs in pool are just ignored by activeCount, 
    // but we leave them as is or reset types if needed.
  }, [config.typeCounts, blobs]);

  useFrame((state, delta) => {
    // ALWAYS read from ref for physics to ensure smooth interpolation
    const currentConfig = configRef.current;

    // --- 1. Audio Analysis with Specific Frequency Ranges ---
    let volScale = 0;
    let volImpulse = 0;
    let volGravity = 0;
    let volMovement = 0;
    let volTime = 0;
    
    if (analyser) {
      analyser.getByteFrequencyData(dataArray);
      const sampleRate = analyser.context.sampleRate;

      volScale = getFrequencyRangeVolume(dataArray, currentConfig.audioScaleFrequencyRange[0], currentConfig.audioScaleFrequencyRange[1], sampleRate);
      volImpulse = getFrequencyRangeVolume(dataArray, currentConfig.audioImpulseFrequencyRange[0], currentConfig.audioImpulseFrequencyRange[1], sampleRate);
      volGravity = getFrequencyRangeVolume(dataArray, currentConfig.audioGravityFrequencyRange[0], currentConfig.audioGravityFrequencyRange[1], sampleRate);
      volMovement = getFrequencyRangeVolume(dataArray, currentConfig.audioMovementFrequencyRange[0], currentConfig.audioMovementFrequencyRange[1], sampleRate);
      volTime = getFrequencyRangeVolume(dataArray, currentConfig.audioTimeFrequencyRange[0], currentConfig.audioTimeFrequencyRange[1], sampleRate);

      // Apply Global Sensitivity to all bands
      volScale = Math.min(volScale * currentConfig.soundSensitivity, 1.0);
      volImpulse = Math.min(volImpulse * currentConfig.soundSensitivity, 1.0);
      volGravity = Math.min(volGravity * currentConfig.soundSensitivity, 1.0);
      volMovement = Math.min(volMovement * currentConfig.soundSensitivity, 1.0);
      volTime = Math.min(volTime * currentConfig.soundSensitivity, 1.0);
    }

    // --- 2. Dynamic Parameters based on Frequency Ranges ---
    
    // Dynamic Gravity
    const currentGravity = currentConfig.gravityStrength + (currentConfig.gravityStrength * volGravity * currentConfig.audioGravityStrength * 10.0);
    
    // Dynamic Time Speed
    const timeMultiplier = 1.0 + (volTime * currentConfig.audioTimeStrength);
    const dt = Math.min(delta, 0.1) * currentConfig.speed * timeMultiplier * 60;

    // Sine Pulse Logic
    const sinePulse = currentConfig.useSineModulation 
        ? (Math.sin(state.clock.elapsedTime * currentConfig.sineSpeed) * 0.5 + 0.5) // 0 to 1
        : 0;
    
    // Calculate total active blobs: Sum of pairs * 2
    const totalPairs = currentConfig.typeCounts[0] + currentConfig.typeCounts[1] + currentConfig.typeCounts[2];
    const activeCount = Math.min(totalPairs * 2, MAX_BLOBS);

    // --- 3. Physics Loop ---
    
    // Force application
    blobs.forEach((blob, i) => {
      if (i >= activeCount) return;

      // --- Scale Calculation ---
      // 1. Audio Component
      const audioScale = volScale * currentConfig.audioScaleStrength * 3.0;
      
      // 2. Sine Component (Additive if enabled)
      const sineEffect = sinePulse * 0.5; // Idle breathing amplitude

      // 3. Combined Scale Factor
      const combinedScaleFactor = currentConfig.minBlobRadius + audioScale + sineEffect;

      const targetRadius = blob.originalRadius * combinedScaleFactor;

      blob.radius += (targetRadius - blob.radius) * 0.1; // Smooth transition

      // Audio Impulse / Chaos
      if (currentConfig.audioImpulseStrength > 0 && volImpulse > 0.05) {
        const impStr = currentConfig.audioImpulseStrength * volImpulse * 0.004; 
        blob.velocity[0] += (Math.random() - 0.5) * impStr;
        blob.velocity[1] += (Math.random() - 0.5) * impStr;
        blob.velocity[2] += (Math.random() - 0.5) * impStr;
      }

      // Movement Acceleration / Speed Boost
      if (currentConfig.audioMovementStrength > 0) {
        const moveBoost = 1.0 + (volMovement * currentConfig.audioMovementStrength * 0.1);
        blob.velocity[0] *= moveBoost;
        blob.velocity[1] *= moveBoost;
        blob.velocity[2] *= moveBoost;
      }

      // Gravity (Center Pull)
      blob.velocity[0] -= blob.position[0] * currentGravity * dt;
      blob.velocity[1] -= blob.position[1] * currentGravity * dt;
      blob.velocity[2] -= blob.position[2] * currentGravity * dt;
    });

    // Pairwise Interactions
    for (let i = 0; i < activeCount; i++) {
      for (let j = i + 1; j < activeCount; j++) {
        const a = blobs[i];
        const b = blobs[j];

        const dx = b.position[0] - a.position[0];
        const dy = b.position[1] - a.position[1];
        const dz = b.position[2] - a.position[2];
        const distSq = dx * dx + dy * dy + dz * dz;
        const dist = Math.sqrt(distSq);

        if (dist < 0.001) continue;

        const dirX = dx / dist;
        const dirY = dy / dist;
        const dirZ = dz / dist;

        let forceStrength = 0;
        
        if (a.type === b.type) {
           // Same types: gentle repulsion (surface tension simulation)
           forceStrength = -currentConfig.interactionStrength; 
        } else if (Math.abs(a.type - b.type) === 3) {
           // Matter <-> Anti-Matter Pair (e.g. 0 vs 3, 1 vs 4): Strong Attraction
           forceStrength = currentConfig.interactionStrength * 3.5;
        } else {
           // Different families: Weak attraction/mix
           forceStrength = currentConfig.interactionStrength * 0.5;
        }

        const fx = dirX * forceStrength * dt;
        const fy = dirY * forceStrength * dt;
        const fz = dirZ * forceStrength * dt;

        a.velocity[0] += fx;
        a.velocity[1] += fy;
        a.velocity[2] += fz;

        b.velocity[0] -= fx;
        b.velocity[1] -= fy;
        b.velocity[2] -= fz;
      }
    }

    // Instability Rule (Tri-Color Repulsion for dissimilar blobs nearby)
    for (let i = 0; i < activeCount; i++) {
      const b = blobs[i];
      let typeMask = (1 << b.type); 
      let groupCenterX = 0;
      let groupCenterY = 0;
      let groupCenterZ = 0;
      let neighbors = 0;
      const reactionRadiusSq = 2.0 * 2.0;

      for (let j = 0; j < activeCount; j++) {
        if (i === j) continue;
        const other = blobs[j];
        const dx = other.position[0] - b.position[0];
        const dy = other.position[1] - b.position[1];
        const dz = other.position[2] - b.position[2];
        
        // Count neighbors in range
        if (dx*dx + dy*dy + dz*dz < reactionRadiusSq) {
          typeMask |= (1 << other.type);
          groupCenterX += other.position[0];
          groupCenterY += other.position[1];
          groupCenterZ += other.position[2];
          neighbors++;
        }
      }
      
      // If we have a mix of many different types (at least 3 unique types), explode slightly
      // Count set bits in typeMask
      let uniqueTypes = 0;
      let tempMask = typeMask;
      while(tempMask > 0) {
        if ((tempMask & 1) === 1) uniqueTypes++;
        tempMask >>= 1;
      }

      if (uniqueTypes >= 3 && neighbors > 0) {
        const avgX = groupCenterX / neighbors;
        const avgY = groupCenterY / neighbors;
        const avgZ = groupCenterZ / neighbors;
        const pushX = b.position[0] - avgX;
        const pushY = b.position[1] - avgY;
        const pushZ = b.position[2] - avgZ;
        const len = Math.sqrt(pushX*pushX + pushY*pushY + pushZ*pushZ) + 0.01;
        
        const explosionStrength = 0.012 * dt; 

        b.velocity[0] += (pushX / len) * explosionStrength;
        b.velocity[1] += (pushY / len) * explosionStrength;
        b.velocity[2] += (pushZ / len) * explosionStrength;
      }
    }

    // Integration
    blobs.forEach((blob, i) => {
      if (i >= activeCount) return;

      // --- SPEED LIMIT ---
      const maxSpeed = 0.12; 
      const speedSq = blob.velocity[0]**2 + blob.velocity[1]**2 + blob.velocity[2]**2;
      if (speedSq > maxSpeed * maxSpeed) {
        const scale = maxSpeed / Math.sqrt(speedSq);
        blob.velocity[0] *= scale;
        blob.velocity[1] *= scale;
        blob.velocity[2] *= scale;
      }

      // Friction
      blob.velocity[0] *= 0.995;
      blob.velocity[1] *= 0.995;
      blob.velocity[2] *= 0.995;

      blob.position[0] += blob.velocity[0] * dt;
      blob.position[1] += blob.velocity[1] * dt;
      blob.position[2] += blob.velocity[2] * dt;

      // --- BOUNDS ---
      // FIX: Use hard clamping instead of spring force to prevent boundary vibration
      const limitX = 4.5;
      const limitY = 2.5;
      const limitZ = 2.0;

      // Check X
      if (blob.position[0] > limitX) {
        blob.position[0] = limitX;
        blob.velocity[0] *= -0.5; // Bounce with dampening
      } else if (blob.position[0] < -limitX) {
        blob.position[0] = -limitX;
        blob.velocity[0] *= -0.5;
      }

      // Check Y
      if (blob.position[1] > limitY) {
        blob.position[1] = limitY;
        blob.velocity[1] *= -0.5;
      } else if (blob.position[1] < -limitY) {
        blob.position[1] = -limitY;
        blob.velocity[1] *= -0.5;
      }
      
      // Check Z
      if (blob.position[2] > limitZ) {
        blob.position[2] = limitZ;
        blob.velocity[2] *= -0.5;
      } else if (blob.position[2] < -limitZ) {
        blob.position[2] = -limitZ;
        blob.velocity[2] *= -0.5;
      }
    });
  });

  return null;
};

interface SimulationCanvasProps {
    config: SimulationConfig;
    configRef: React.MutableRefObject<SimulationConfig>;
    analyser: AnalyserNode | null;
    rotationAngleRef: React.MutableRefObject<number>;
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({ config, configRef, analyser, rotationAngleRef }) => {
  const blobsRef = useRef<BlobData[]>(initBlobs());

  return (
    <Canvas camera={{ position: [0, 0, config.cameraDistance], fov: 45 }}>
      <CameraRig 
        configRef={configRef}
      />
      <PhysicsHandler config={config} configRef={configRef} blobs={blobsRef.current} analyser={analyser} />
      <LiquidShader blobs={blobsRef.current} configRef={configRef} rotationAngleRef={rotationAngleRef} />
    </Canvas>
  );
};