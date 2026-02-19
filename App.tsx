import React, { useState, useCallback, useRef, useEffect } from 'react';
import { SimulationCanvas } from './components/SimulationCanvas';
import { Controls } from './components/Controls';
import { SimulationConfig } from './types';
import { PRESETS } from './presets';
import { lerpConfig } from './utils';

// 1x1 Transparent PNG Base64
const INVISIBLE_CURSOR = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

// Helper for App.tsx
const getRangeVolume = (data: Uint8Array, minHz: number, maxHz: number, sampleRate: number): number => {
  const nyquist = sampleRate / 2;
  const bufferLength = data.length;
  const startBin = Math.floor((minHz / nyquist) * bufferLength);
  const endBin = Math.floor((maxHz / nyquist) * bufferLength);
  let sum = 0;
  let count = 0;
  const safeStart = Math.max(0, startBin);
  const safeEnd = Math.min(bufferLength - 1, endBin);
  if (safeStart >= safeEnd) return 0;
  for (let i = safeStart; i <= safeEnd; i++) {
    sum += data[i];
    count++;
  }
  return count > 0 ? (sum / count) / 255.0 : 0;
};

const App: React.FC = () => {
  const [simKey, setSimKey] = useState(0);
  const [audioStarted, setAudioStarted] = useState(false);
  const [immersiveMode, setImmersiveMode] = useState(false);
  const [viewportRotation, setViewportRotation] = useState(0);
  const viewportRotationRef = useRef(0);
  
  // Audio State
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  // --- LAYER SYSTEM ---
  // Layer 0 and Layer 1 refs
  const overlayRef0 = useRef<HTMLImageElement>(null);
  const overlayRef1 = useRef<HTMLImageElement>(null);
  
  // Tracks which layer index (0 or 1) is currently the "Main" visible one.
  const activeLayerIndexRef = useRef<0 | 1>(0);

  // Holds specific configurations for each layer independently.
  const layerConfigsRef = useRef<[SimulationConfig, SimulationConfig]>([
    PRESETS[0].config, 
    PRESETS[0].config
  ]);

  // React State for Image URLs (to trigger DOM updates)
  const [layerImages, setLayerImages] = useState<[string, string]>([
    PRESETS[0].config.overlay.imageSrc,
    PRESETS[0].config.overlay.imageSrc
  ]);

  // --- GLOBAL STATE ---
  const [config, setConfig] = useState<SimulationConfig>(PRESETS[0].config);
  const currentConfigRef = useRef<SimulationConfig>(PRESETS[0].config); // Used for 3D physics (morphing)

  // Transition Settings
  const [transitionDuration, setTransitionDuration] = useState(1.5);
  const [transitionMode, setTransitionMode] = useState<'sequential' | 'simultaneous'>('sequential');
  
  const transitionDurationRef = useRef(1.5);
  const transitionModeRef = useRef<'sequential' | 'simultaneous'>('sequential');
  const transitionStartTimeRef = useRef<number | null>(null);

  useEffect(() => {
    transitionDurationRef.current = transitionDuration;
  }, [transitionDuration]);

  useEffect(() => {
    transitionModeRef.current = transitionMode;
  }, [transitionMode]);

  // Auto Cycle
  const [autoCycleEnabled, setAutoCycleEnabled] = useState(false);
  const [cycleMode, setCycleMode] = useState<'sequence' | 'random'>('sequence');
  const [cycleDuration, setCycleDuration] = useState(15);
  const lastAutoCycleTimeRef = useRef<number>(0);
  const currentPresetIndexRef = useRef<number>(0);


  // --- TRANSITION LOGIC ---

  const transitionToPreset = useCallback((presetId: string) => {
    const preset = PRESETS.find(p => p.id === presetId);
    if (!preset) return;

    // 1. Identify indices
    const oldIndex = activeLayerIndexRef.current;
    const newIndex = oldIndex === 0 ? 1 : 0;

    // 2. Setup the New Layer's slot with the Target Preset.
    // We strictly overwrite the target slot with the static config of the new preset.
    // We leave the old slot COMPLETELY UNTOUCHED.
    layerConfigsRef.current[newIndex] = JSON.parse(JSON.stringify(preset.config));

    // 3. Update Images (React State)
    setLayerImages(prev => {
        const next = [...prev] as [string, string];
        next[newIndex] = preset.config.overlay.imageSrc;
        return next;
    });

    // 4. Start Transition
    transitionStartTimeRef.current = performance.now();
    
    // Update Tracking
    const idx = PRESETS.findIndex(p => p.id === presetId);
    if (idx !== -1) currentPresetIndexRef.current = idx;
    lastAutoCycleTimeRef.current = performance.now();

  }, []);

  const handleConfigChange = useCallback((newConfig: SimulationConfig) => {
    setConfig(newConfig);
    
    // Update the master ref (Physics)
    currentConfigRef.current = newConfig;

    // BLOCKER: Only update active layer config if we are NOT in a transition.
    // This protects the static masks from being polluted by the interpolated config loop.
    if (transitionStartTimeRef.current === null) {
        layerConfigsRef.current[activeLayerIndexRef.current] = JSON.parse(JSON.stringify(newConfig));
    }
  }, []);


  // --- ANIMATION LOOP ---
  useEffect(() => {
    let rafId: number;
    const dataArray = analyserRef.current ? new Uint8Array(analyserRef.current.frequencyBinCount) : null;

    // Helper: Apply transforms to a specific DOM element using a specific Config
    const applyStyle = (
        el: HTMLElement | null, 
        conf: SimulationConfig, 
        opacityMultiplier: number,
        audioData: Uint8Array | null,
        analyserNode: AnalyserNode | null
    ) => {
        if (!el) return;

        let scaleMod = 1.0;
        // Independent Audio Reactivity for this layer
        if (analyserNode && audioData) {
            const sampleRate = analyserNode.context.sampleRate;
            const [minHz, maxHz] = conf.overlay.audioScaleFrequencyRange;
            let vol = getRangeVolume(audioData, minHz, maxHz, sampleRate);
            vol = Math.min(vol * conf.soundSensitivity, 1.0);
            if (conf.overlay.audioScaleStrength > 0) {
                scaleMod = 1.0 + (vol * conf.overlay.audioScaleStrength);
            }
        }
        
        const { overlay } = conf;
        // The base width/height/scale comes strictly from 'conf'.
        const finalSx = overlay.scaleX * scaleMod;
        const finalSy = overlay.scaleY * scaleMod;
        
        el.style.transform = `rotate(${viewportRotationRef.current}deg) translate(${overlay.offsetX}px, ${overlay.offsetY}px) scale(${finalSx}, ${finalSy})`;
        // Use vmin instead of % to prevent aspect ratio distortion on window resize
        el.style.width = `${overlay.sizeX}vmin`;
        el.style.height = `${overlay.sizeY}vmin`;
        
        const finalOpacity = overlay.opacity * opacityMultiplier;
        el.style.opacity = finalOpacity.toFixed(3);
        
        // Force display block if there's any visibility intention
        el.style.display = finalOpacity > 0.001 ? 'block' : 'none';
    };

    const animate = (time: number) => {
      // 1. Audio Data
      if (analyserRef.current && dataArray) {
          analyserRef.current.getByteFrequencyData(dataArray);
      }

      // CRITICAL: Capture state at start of frame.
      const currentActiveIdx = activeLayerIndexRef.current;
      const nextIdx = currentActiveIdx === 0 ? 1 : 0;

      // 2. Transition Logic
      const isTransitioning = transitionStartTimeRef.current !== null;
      let t = 0; // 0 to 1 progress

      if (isTransitioning) {
          const durationMs = transitionDurationRef.current * 1000;
          const elapsed = time - transitionStartTimeRef.current!;
          t = Math.min(elapsed / durationMs, 1.0);
          
          // Easing for physics morphing (Standard ease-in-out)
          const easeT = t * t * (3 - 2 * t);
          
          // 3D SCENE: Interpolate (Morph) between Old and New configs
          // This affects the METABALLS only (colors, physics).
          const blendedConfig = lerpConfig(
              layerConfigsRef.current[currentActiveIdx], 
              layerConfigsRef.current[nextIdx], 
              easeT
          );
          currentConfigRef.current = blendedConfig;
          setConfig(blendedConfig); 

          // Finish Transition State Update
          if (t >= 1.0) {
              transitionStartTimeRef.current = null;
              activeLayerIndexRef.current = nextIdx;
              // Ensure final state is clean for the next frame
              currentConfigRef.current = layerConfigsRef.current[nextIdx];
          }
      }

      // 3. Render Masks
      const elSource = currentActiveIdx === 0 ? overlayRef0.current : overlayRef1.current;
      const elTarget = currentActiveIdx === 0 ? overlayRef1.current : overlayRef0.current;

      if (isTransitioning) {
          let sourceOpacity = 1.0;
          let targetOpacity = 0.0;
          const mode = transitionModeRef.current;
          
          // Z-INDEX MANAGEMENT:
          // Target (Incoming) must be ON TOP of Source (Outgoing) to cover it.
          if (elTarget) elTarget.style.zIndex = '20';
          if (elSource) elSource.style.zIndex = '10';

          if (mode === 'sequential') {
              // --- SEQUENTIAL (Safety Overlap) ---
              // 0.0 - 0.5: Target fades IN (Source stays 1.0)
              // 0.5 - 1.0: Source fades OUT (Target stays 1.0)
              if (t < 0.5) {
                targetOpacity = t * 2.0;
                sourceOpacity = 1.0;
              } else {
                targetOpacity = 1.0;
                sourceOpacity = 1.0 - ((t - 0.5) * 2.0);
              }
          } else {
              // --- INTERLEAVED OVERLAP (Smoother Sequential) ---
              // To prevent the "Transparency Hole" (seeing background through black masks),
              // we must ensure at least one mask is fully opaque (or near opaque) at all times.
              
              // Target Fades IN early (0.0 -> 0.6)
              if (t < 0.6) {
                const norm = t / 0.6;
                // Cubic ease-out for fast entry
                targetOpacity = 1.0 - Math.pow(1.0 - norm, 3);
              } else {
                targetOpacity = 1.0;
              }

              // Source Fades OUT late (0.4 -> 1.0)
              // This overlap (0.4 to 0.6) ensures screen is dark when swapping dominance
              if (t < 0.4) {
                sourceOpacity = 1.0;
              } else {
                const norm = (t - 0.4) / 0.6;
                // Cubic ease-in for slow exit start
                sourceOpacity = 1.0 - Math.pow(norm, 3);
              }
          }

          // Source (Old)
          applyStyle(elSource, layerConfigsRef.current[currentActiveIdx], sourceOpacity, dataArray, analyserRef.current);
          
          // Target (New)
          applyStyle(elTarget, layerConfigsRef.current[nextIdx], targetOpacity, dataArray, analyserRef.current);

      } else {
          // IDLE
          // Only render active layer
          // Reset Z-Index of active to base
          if (elSource) elSource.style.zIndex = '10';
          applyStyle(elSource, layerConfigsRef.current[currentActiveIdx], 1.0, dataArray, analyserRef.current);

          // Hide the inactive layer
          if (elTarget) {
             elTarget.style.opacity = '0';
             elTarget.style.display = 'none';
             elTarget.style.zIndex = '1';
          }
      }

      // 4. Auto Cycle
      if (autoCycleEnabled && audioStarted && !isTransitioning) {
         if (time - lastAutoCycleTimeRef.current > cycleDuration * 1000) {
            let nextIndex = 0;
            if (cycleMode === 'random') {
                nextIndex = Math.floor(Math.random() * PRESETS.length);
                if (nextIndex === currentPresetIndexRef.current) {
                    nextIndex = (nextIndex + 1) % PRESETS.length;
                }
            } else {
                nextIndex = (currentPresetIndexRef.current + 1) % PRESETS.length;
            }
            transitionToPreset(PRESETS[nextIndex].id);
         }
      } else if (!autoCycleEnabled && !isTransitioning) {
          lastAutoCycleTimeRef.current = time;
      }

      rafId = requestAnimationFrame(animate);
    };

    if (audioStarted) {
      rafId = requestAnimationFrame(animate);
    } else {
       // Static Preview (Manual Render)
       const idxActive = activeLayerIndexRef.current;
       const elActive = idxActive === 0 ? overlayRef0.current : overlayRef1.current;
       const elNext = idxActive === 0 ? overlayRef1.current : overlayRef0.current;
       
       if (elActive) {
           const conf = currentConfigRef.current;
           const rot = viewportRotationRef.current;
           elActive.style.transform = `rotate(${rot}deg) translate(${conf.overlay.offsetX}px, ${conf.overlay.offsetY}px) scale(${conf.overlay.scaleX}, ${conf.overlay.scaleY})`;
           // Use vmin for static render too
           elActive.style.width = `${conf.overlay.sizeX}vmin`;
           elActive.style.height = `${conf.overlay.sizeY}vmin`;
           elActive.style.opacity = conf.overlay.opacity.toFixed(3);
           elActive.style.display = 'block';
       }
       if (elNext) {
           elNext.style.opacity = '0';
           elNext.style.display = 'none';
       }
    }

    return () => cancelAnimationFrame(rafId);
  }, [audioStarted, autoCycleEnabled, cycleMode, cycleDuration, transitionToPreset]);

  // --- HANDLERS ---
  const enumerateDevices = async () => {
    try {
        // Must ensure we have permission first, otherwise labels are empty
        const devices = await navigator.mediaDevices.enumerateDevices();
        const inputs = devices.filter(d => d.kind === 'audioinput');
        setAudioDevices(inputs);
        // If we don't have a selected ID yet, and devices exist, pick the first one or default
        if (!selectedDeviceId && inputs.length > 0) {
             // We don't necessarily want to force one, default is usually 'default'
        }
    } catch (e) {
        console.error("Could not enumerate devices", e);
    }
  };

  const startAudio = async (deviceId?: string) => {
    try {
      // 1. Config logic to avoid audio processing (echo cancellation, etc)
      // This is crucial for "Audio Card" / Loopback inputs
      const audioConstraints = {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false,
          latency: 0
      };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
      
      // 2. Setup Audio Context
      let audioCtx = audioContextRef.current;
      if (!audioCtx) {
          audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          audioContextRef.current = audioCtx;
      } else if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
      }

      // 3. Setup Source Node
      // Disconnect old source if exists
      if (sourceNodeRef.current) {
          sourceNodeRef.current.disconnect();
      }
      
      const source = audioCtx.createMediaStreamSource(stream);
      sourceNodeRef.current = source;

      // 4. Setup Analyser if not exists
      if (!analyserRef.current) {
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.8;
          analyserRef.current = analyser;
      }

      // Connect source -> analyser
      source.connect(analyserRef.current);
      
      setAudioStarted(true);
      lastAutoCycleTimeRef.current = performance.now();

      // 5. Update Device List (now that we have permissions)
      await enumerateDevices();
      
      // If we passed a specific ID, ensure it's set in state
      if (deviceId) setSelectedDeviceId(deviceId);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or not available. Please check browser permissions.");
    }
  };

  const handleDeviceChange = (deviceId: string) => {
      setSelectedDeviceId(deviceId);
      // Restart audio with new device
      startAudio(deviceId);
  };

  const handleRestart = useCallback(() => {
    setSimKey(prev => prev + 1);
  }, []);

  const handleRotateViewport = useCallback(() => {
    setViewportRotation(prev => {
      const next = (prev + 90) % 360;
      viewportRotationRef.current = next;
      return next;
    });
  }, []);

  const toggleImmersive = useCallback(() => {
    if (!immersiveMode) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.warn("Fullscreen request denied", err);
      });
      setImmersiveMode(true);
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch((err) => console.warn(err));
      }
      setImmersiveMode(false);
    }
  }, [immersiveMode]);

  useEffect(() => {
    const handleFsChange = () => {
      setImmersiveMode(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    
    // Also listen for device changes (plug/unplug)
    navigator.mediaDevices.addEventListener('devicechange', enumerateDevices);
    return () => {
        document.removeEventListener('fullscreenchange', handleFsChange);
        navigator.mediaDevices.removeEventListener('devicechange', enumerateDevices);
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden flex items-center justify-center">
      {/* Global Cursor Override Style for Immersive Mode */}
      {immersiveMode && (
        <style>
            {`
            body, html, #root, * {
                cursor: url('${INVISIBLE_CURSOR}'), none !important;
            }
            `}
        </style>
      )}

      {/* Simulation Layer */}
      <div className="absolute inset-0 z-0 w-full h-full">
        <SimulationCanvas 
          key={simKey} 
          config={config}
          configRef={currentConfigRef} 
          analyser={analyserRef.current}
          rotationAngleRef={viewportRotationRef}
        />
      </div>

      {/* OVERLAY LAYER (Strict Double Buffer) */}
      <div className="absolute inset-0 pointer-events-none z-[5] overflow-hidden grid place-items-center">
            {/* Layer 0 */}
            <img 
              ref={overlayRef0}
              src={layerImages[0]}
              alt="Mask Layer 0"
              className="block"
              style={{
                gridArea: '1/1',
                boxShadow: '0 0 0 200vmax black',
                outline: '100px solid black',
                willChange: 'transform, opacity',
                transition: 'none',
              }}
            />
            {/* Layer 1 */}
             <img 
              ref={overlayRef1}
              src={layerImages[1]}
              alt="Mask Layer 1"
              className="block"
              style={{
                gridArea: '1/1',
                boxShadow: '0 0 0 200vmax black',
                outline: '100px solid black',
                willChange: 'transform, opacity',
                transition: 'none',
              }}
            />
        </div>

      {/* Audio Start Overlay */}
      {!audioStarted && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <button 
            onClick={() => startAudio()}
            className="px-8 py-4 bg-gradient-to-r from-pink-500 to-yellow-500 hover:from-pink-400 hover:to-yellow-400 text-black font-bold rounded-full text-xl shadow-lg transition-all transform hover:scale-105"
          >
            START VISUALIZER
          </button>
        </div>
      )}

      {/* Toggle Fullscreen/Immersive Button - Hidden in Immersive Mode */}
      {audioStarted && !immersiveMode && (
        <button
          onClick={toggleImmersive}
          className="absolute top-4 left-4 z-40 text-white/50 hover:text-white transition-colors p-2"
          title="Enter Fullscreen"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
        </button>
      )}

      {/* Rotate Viewport Button */}
      {audioStarted && !immersiveMode && (
        <button
          onClick={handleRotateViewport}
          className="absolute top-4 left-14 z-40 flex flex-col items-center text-white/50 hover:text-white transition-colors p-2"
          title={`Rotate Viewport (current: ${viewportRotation}°)`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className="text-[9px] font-mono leading-none mt-0.5">{viewportRotation}°</span>
        </button>
      )}

      {/* Controls UI */}
      {audioStarted && !immersiveMode && (
        <Controls 
          config={config} 
          onChange={handleConfigChange} 
          onRestart={handleRestart}
          analyser={analyserRef.current}
          
          audioDevices={audioDevices}
          selectedDeviceId={selectedDeviceId}
          onDeviceChange={handleDeviceChange}

          autoCycleEnabled={autoCycleEnabled}
          onAutoCycleChange={setAutoCycleEnabled}
          cycleMode={cycleMode}
          onCycleModeChange={setCycleMode}
          cycleDuration={cycleDuration}
          onCycleDurationChange={setCycleDuration}
          onSelectPreset={transitionToPreset}
          
          transitionDuration={transitionDuration}
          onTransitionDurationChange={setTransitionDuration}
          transitionMode={transitionMode}
          onTransitionModeChange={setTransitionMode}
        />
      )}

      {/* Minimal Title */}
      {!immersiveMode && (
        <div className="absolute bottom-8 left-8 pointer-events-none z-10">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 tracking-tighter opacity-90">
            JUNGLE FRUIT PLAZMA
          </h1>
          <p className="text-xs text-white opacity-60 mt-1 font-mono">PSYCHEDELIC FLUID SIM</p>
        </div>
      )}
    </div>
  );
};

export default App;