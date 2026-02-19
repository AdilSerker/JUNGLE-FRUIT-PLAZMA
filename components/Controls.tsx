import React, { useEffect, useRef, useState } from 'react';
import { SimulationConfig } from '../types';
import { PRESETS } from '../presets';

interface ControlsProps {
  config: SimulationConfig;
  onChange: (newConfig: SimulationConfig) => void;
  onRestart: () => void;
  analyser: AnalyserNode | null;

  // Audio Device Selection
  audioDevices: MediaDeviceInfo[];
  selectedDeviceId: string;
  onDeviceChange: (deviceId: string) => void;
  
  // Auto Cycle Props
  autoCycleEnabled: boolean;
  onAutoCycleChange: (enabled: boolean) => void;
  cycleMode: 'sequence' | 'random';
  onCycleModeChange: (mode: 'sequence' | 'random') => void;
  cycleDuration: number;
  onCycleDurationChange: (sec: number) => void;
  
  // Explicit preset handler for UI
  onSelectPreset: (id: string) => void;

  // Transition Settings
  transitionDuration: number;
  onTransitionDurationChange: (sec: number) => void;
  transitionMode: 'sequential' | 'simultaneous';
  onTransitionModeChange: (mode: 'sequential' | 'simultaneous') => void;
}

// Minimal Dual Slider Component for Frequency Ranges (0 - 20000 Hz)
const FrequencyRangeSlider: React.FC<{
  min: number;
  max: number;
  value: [number, number];
  onChange: (val: [number, number]) => void;
}> = ({ min, max, value, onChange }) => {
  const rangeRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null);

  const getPercentage = (val: number) => ((val - min) / (max - min)) * 100;

  const handlePointerDown = (e: React.PointerEvent, handle: 'min' | 'max') => {
    e.preventDefault();
    setIsDragging(handle);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(null);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !rangeRef.current) return;
    const rect = rangeRef.current.getBoundingClientRect();
    const perc = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const val = min + (perc / 100) * (max - min);

    if (isDragging === 'min') {
      const newVal = Math.min(val, value[1] - 100);
      onChange([Math.max(min, newVal), value[1]]);
    } else {
      const newVal = Math.max(val, value[0] + 100);
      onChange([value[0], Math.min(max, newVal)]);
    }
  };

  const l = getPercentage(value[0]);
  const r = getPercentage(value[1]);

  return (
    <div 
        className="relative w-full h-8 flex items-center select-none touch-none"
        ref={rangeRef}
        onPointerMove={handlePointerMove}
    >
      {/* Track Background */}
      <div className="absolute left-0 right-0 h-1 bg-gray-700 rounded-full"></div>
      
      {/* Active Range */}
      <div 
        className="absolute h-1 bg-blue-500 rounded-full"
        style={{ left: `${l}%`, width: `${r - l}%` }}
      ></div>

      {/* Min Thumb */}
      <div 
        className="absolute w-4 h-4 bg-white rounded-full shadow cursor-ew-resize flex items-center justify-center group z-10 hover:scale-110 transition-transform"
        style={{ left: `calc(${l}% - 8px)` }}
        onPointerDown={(e) => handlePointerDown(e, 'min')}
        onPointerUp={handlePointerUp}
      >
         <div className="absolute -top-5 text-[8px] bg-black px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {Math.round(value[0])} Hz
         </div>
      </div>

      {/* Max Thumb */}
      <div 
        className="absolute w-4 h-4 bg-white rounded-full shadow cursor-ew-resize flex items-center justify-center group z-10 hover:scale-110 transition-transform"
        style={{ left: `calc(${r}% - 8px)` }}
        onPointerDown={(e) => handlePointerDown(e, 'max')}
        onPointerUp={handlePointerUp}
      >
         <div className="absolute -top-5 text-[8px] bg-black px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {Math.round(value[1])} Hz
         </div>
      </div>
    </div>
  );
};

export const Controls: React.FC<ControlsProps> = ({ 
  config, onChange, onRestart, analyser, 
  audioDevices, selectedDeviceId, onDeviceChange,
  autoCycleEnabled, onAutoCycleChange,
  cycleMode, onCycleModeChange,
  cycleDuration, onCycleDurationChange,
  onSelectPreset,
  transitionDuration, onTransitionDurationChange,
  transitionMode, onTransitionModeChange
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);

  useEffect(() => {
    if (!analyser || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let animationId: number;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const draw = () => {
      animationId = requestAnimationFrame(draw);
      
      analyser.getByteFrequencyData(dataArray);

      // Clear with some transparency for trail effect (optional, here just clear)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength);
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height;

        // Gradient color based on frequency
        const r = barHeight + (25 * (i/bufferLength));
        const g = 250 * (i/bufferLength);
        const b = 50;

        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

        x += barWidth;
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [analyser]);

  // Generate valid TypeScript code for presets.ts
  const handleCopyPresetCode = () => {
    // 1. Deep clone to manipulate for export
    const exportConfig = JSON.parse(JSON.stringify(config));

    // 2. Handle Blob URLs (images uploaded by user)
    // We cannot save blob: urls permanently, so we replace them with a placeholder
    if (exportConfig.overlay.imageSrc && exportConfig.overlay.imageSrc.startsWith('blob:')) {
        exportConfig.overlay.imageSrc = "REPLACE_WITH_YOUR_IMAGE_URL";
    }

    // 3. Convert to formatted JSON
    let jsonString = JSON.stringify(exportConfig, null, 6); // High indentation for readability

    // 4. Regex to remove quotes from keys (e.g. "speed": -> speed:)
    // This makes it valid TS object syntax. 
    // Matches keys at start of line or after { or ,
    jsonString = jsonString.replace(/"([a-zA-Z0-9_]+)":/g, '$1:');
    
    // 5. Remove the outer curly braces of the config object 
    // so we can wrap it in our `...BASE_CONFIG` block
    const innerContent = jsonString.substring(1, jsonString.length - 1);

    // 6. Construct the final string
    const tsOutput = `
  {
    id: 'custom_${Date.now()}',
    name: 'New Custom Preset',
    config: {
      ...BASE_CONFIG,
      ${innerContent}
    }
  },`;

    navigator.clipboard.writeText(tsOutput).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    });
  };

  const handleChange = (key: keyof SimulationConfig, value: any) => {
    onChange({ ...config, [key]: value });
  };

  const handleMaterialChange = (key: keyof SimulationConfig['material'], value: any) => {
    onChange({
      ...config,
      material: {
        ...config.material,
        [key]: value
      }
    });
  };

  const handleOverlayChange = (key: keyof SimulationConfig['overlay'], value: any) => {
    onChange({
      ...config,
      overlay: {
        ...config.overlay,
        [key]: value
      }
    });
  };

  const handlePaletteChange = (typeIndex: number, position: 'start' | 'end', color: string) => {
    const newPalette = { ...config.palette };
    // @ts-ignore
    newPalette[typeIndex] = { ...newPalette[typeIndex], [position]: color };
    onChange({ ...config, palette: newPalette });
  };

  const handleCountChange = (typeIndex: number, newCount: number) => {
    const newCounts = [...config.typeCounts] as [number, number, number];
    newCounts[typeIndex] = newCount;
    onChange({ ...config, typeCounts: newCounts });
  };

  const renderConfigSection = (id: number, label: string) => (
    <div className="mb-4 bg-white/5 p-3 rounded-lg">
      <div className="flex justify-between items-center mb-2">
         <h4 className={`text-[10px] font-bold uppercase ${id === 0 ? 'text-cyan-400' : id === 1 ? 'text-purple-400' : 'text-yellow-400'}`}>
            {label}
         </h4>
         <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-400 uppercase">Pairs</span>
            <input 
              type="number" 
              min="0" 
              max="10" 
              value={config.typeCounts[id]} 
              onChange={(e) => handleCountChange(id, Math.max(0, Math.min(10, parseInt(e.target.value) || 0)))}
              className="w-10 h-5 bg-black/40 border border-white/10 rounded text-right text-xs text-white px-1"
            />
         </div>
      </div>
      
      {/* Colors */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 w-16">Matter</span>
            <div className="flex gap-2">
                {/* @ts-ignore */}
                <input 
                type="color" 
                value={config.palette[id].start}
                onChange={(e) => handlePaletteChange(id, 'start', e.target.value)}
                className="w-5 h-4 rounded cursor-pointer border-none bg-transparent"
                />
                {/* @ts-ignore */}
                <input 
                type="color" 
                value={config.palette[id].end}
                onChange={(e) => handlePaletteChange(id, 'end', e.target.value)}
                className="w-5 h-4 rounded cursor-pointer border-none bg-transparent"
                />
            </div>
        </div>
        <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 w-16">Anti-M</span>
            <div className="flex gap-2">
                {/* @ts-ignore */}
                <input 
                type="color" 
                value={config.palette[id + 3].start}
                onChange={(e) => handlePaletteChange(id + 3, 'start', e.target.value)}
                className="w-5 h-4 rounded cursor-pointer border-none bg-transparent"
                />
                {/* @ts-ignore */}
                <input 
                type="color" 
                value={config.palette[id + 3].end}
                onChange={(e) => handlePaletteChange(id + 3, 'end', e.target.value)}
                className="w-5 h-4 rounded cursor-pointer border-none bg-transparent"
                />
            </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-white w-80 shadow-2xl z-20 transition-all hover:bg-black/80 max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold bg-gradient-to-r from-pink-500 to-cyan-400 bg-clip-text text-transparent">
          Settings
        </h2>
        <button 
          onClick={handleCopyPresetCode}
          className={`text-xs px-3 py-1 rounded-full border transition-all font-mono font-bold ${copyFeedback ? 'bg-green-500/20 border-green-500 text-green-300' : 'bg-purple-500/20 border-purple-500/50 text-purple-300 hover:bg-purple-500/40'}`}
        >
          {copyFeedback ? 'COPIED!' : 'COPY PRESET CODE'}
        </button>
      </div>

       {/* FREQUENCY MONITOR */}
       <div className="mb-6 bg-black/40 p-3 rounded-lg border border-white/5">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xs font-bold text-green-400 uppercase tracking-widest">Live Frequency</h3>
          <span className="text-[10px] text-gray-500 font-mono">
            {analyser ? `0 - ${analyser.context.sampleRate / 2}Hz` : 'OFF'}
          </span>
        </div>
        
        {/* Device Selector */}
        {audioDevices.length > 0 && (
           <div className="mb-2">
             <select 
               value={selectedDeviceId}
               onChange={(e) => onDeviceChange(e.target.value)}
               className="w-full bg-black/50 border border-white/20 rounded px-2 py-1 text-[10px] text-gray-300 focus:outline-none focus:border-green-500"
             >
                {audioDevices.map(device => (
                    <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Device ${device.deviceId.slice(0, 5)}...`}
                    </option>
                ))}
             </select>
           </div>
        )}

        <canvas 
          ref={canvasRef} 
          width={280} 
          height={60} 
          className="w-full h-16 rounded bg-black/20"
        />
        <div className="flex justify-between text-[8px] text-gray-600 mt-1 font-mono uppercase">
           <span>Low</span>
           <span>Mid</span>
           <span>High</span>
        </div>
      </div>

      {/* FULL PRESETS GRID */}
      <div className="mb-6">
        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest border-b border-white/10 pb-2 mb-4">Presets</h3>
        
        {/* Preset Cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
            {PRESETS.map((preset) => (
                <button
                    key={preset.id}
                    onClick={() => onSelectPreset(preset.id)}
                    className="group relative overflow-hidden rounded-lg border border-white/10 hover:border-white/40 transition-all bg-black aspect-square flex flex-col"
                    style={{
                        // Add a subtle radial glow behind the image based on the base color
                        // This helps dark icons (Monstera/Granat) stand out from the black bg
                        background: `radial-gradient(circle at center, ${preset.config.palette[0].start}40 0%, transparent 75%)`
                    }}
                >
                    {/* Thumbnail Mask */}
                    <div className="flex-1 w-full relative flex items-center justify-center p-2">
                        <img 
                            src={preset.config.overlay.imageSrc} 
                            alt={preset.name}
                            className="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity"
                            style={{ 
                                // Use Palette[1] (Highlight) instead of Palette[0] (Base) for the glow.
                                // Base colors are often very dark (Dark Green, Deep Red), while [1] is lighter.
                                filter: `drop-shadow(0 0 10px ${preset.config.palette[1].start})` 
                            }}
                        />
                    </div>
                    {/* Name */}
                    <div className="p-2 bg-white/5 w-full text-center z-10">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/80 group-hover:text-white shadow-black drop-shadow-md">
                            {preset.name}
                        </span>
                    </div>
                </button>
            ))}
        </div>

        {/* Transition Settings */}
        <div className="mb-4 bg-white/5 p-3 rounded-lg">
             {/* Transition Time */}
             <div className="mb-3">
                <div className="flex justify-between mb-1">
                    <label className="text-[10px] text-gray-400">Transition Time</label>
                    <span className="text-[10px] text-pink-400">{transitionDuration}s</span>
                </div>
                <input
                    type="range"
                    min="0.1"
                    max="10.0"
                    step="0.1"
                    value={transitionDuration}
                    onChange={(e) => onTransitionDurationChange(parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                />
             </div>
             
             {/* Transition Mode */}
             <div>
                 <label className="text-[10px] text-gray-400 block mb-1">Transition Mode</label>
                 <div className="flex bg-black/40 rounded p-1">
                     <button 
                        onClick={() => onTransitionModeChange('sequential')}
                        className={`flex-1 text-[10px] py-1 rounded transition-colors ${transitionMode === 'sequential' ? 'bg-white/20 text-white font-bold' : 'text-gray-500 hover:text-gray-300'}`}
                     >
                        Sequential
                     </button>
                     <button 
                        onClick={() => onTransitionModeChange('simultaneous')}
                        className={`flex-1 text-[10px] py-1 rounded transition-colors ${transitionMode === 'simultaneous' ? 'bg-white/20 text-white font-bold' : 'text-gray-500 hover:text-gray-300'}`}
                     >
                        Simultaneous
                     </button>
                 </div>
             </div>
        </div>

        {/* Auto Cycle Controls */}
        <div className="bg-white/5 p-3 rounded-lg">
            <div className="flex items-center justify-between mb-3">
                <label className="text-xs text-gray-300 font-bold flex items-center gap-2">
                    <input 
                        type="checkbox" 
                        checked={autoCycleEnabled}
                        onChange={(e) => onAutoCycleChange(e.target.checked)}
                        className="w-4 h-4 rounded bg-gray-700 border-gray-600 text-pink-500"
                    />
                    Auto-Switch Presets
                </label>
                {autoCycleEnabled && (
                    <span className="text-[10px] text-pink-400 animate-pulse">ACTIVE</span>
                )}
            </div>
            
            {autoCycleEnabled && (
                <div className="space-y-3 pl-4 border-l border-white/10">
                    <div>
                         <label className="text-[10px] text-gray-400 block mb-1">Switch Mode</label>
                         <div className="flex bg-black/40 rounded p-1">
                             <button 
                                onClick={() => onCycleModeChange('sequence')}
                                className={`flex-1 text-[10px] py-1 rounded ${cycleMode === 'sequence' ? 'bg-white/20 text-white' : 'text-gray-500'}`}
                             >
                                Sequence
                             </button>
                             <button 
                                onClick={() => onCycleModeChange('random')}
                                className={`flex-1 text-[10px] py-1 rounded ${cycleMode === 'random' ? 'bg-white/20 text-white' : 'text-gray-500'}`}
                             >
                                Random
                             </button>
                         </div>
                    </div>
                    <div>
                         <div className="flex justify-between mb-1">
                            <label className="text-[10px] text-gray-400">Cooldown (sec)</label>
                            <span className="text-[10px] text-pink-400">{cycleDuration}s</span>
                         </div>
                         <input
                            type="range"
                            min="1"
                            max="60"
                            step="1"
                            value={cycleDuration}
                            onChange={(e) => onCycleDurationChange(parseInt(e.target.value))}
                            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                         />
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-6">

        {/* --- SCENE SETTINGS --- */}
        <div className="pt-2">
          <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest border-b border-white/10 pb-2 mb-4">Scene Settings</h3>
          
           {/* Camera Speed */}
           <div className="mb-4">
            <div className="flex justify-between mb-2">
              <label className="text-xs text-gray-300 font-medium">Rotation Speed</label>
              <span className="text-xs text-blue-300 font-mono">{config.cameraRotationSpeed.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="-2.0"
              max="2.0"
              step="0.05"
              value={config.cameraRotationSpeed}
              onChange={(e) => handleChange('cameraRotationSpeed', parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Camera Distance */}
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <label className="text-xs text-gray-300 font-medium">Camera Distance</label>
              <span className="text-xs text-blue-300 font-mono">{config.cameraDistance.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="10.0"
              max="50.0"
              step="1.0"
              value={config.cameraDistance}
              onChange={(e) => handleChange('cameraDistance', parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Camera Sine Modulation */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
               <label className="text-xs text-gray-300 font-medium flex items-center gap-2">
                  <input 
                      type="checkbox"
                      checked={config.useCameraDistanceSine}
                      onChange={(e) => handleChange('useCameraDistanceSine', e.target.checked)}
                      className="w-4 h-4 rounded bg-gray-700 border-gray-600 text-blue-500"
                  />
                  Distance Sine Wave
               </label>
            </div>
            {config.useCameraDistanceSine && (
               <div className="pl-4 border-l border-white/10 space-y-2">
                  <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-[10px] text-gray-400">Sine Speed</label>
                        <span className="text-[10px] text-gray-400">{config.cameraDistanceSineSpeed.toFixed(1)}</span>
                    </div>
                    <input
                        type="range"
                        min="0.1"
                        max="5.0"
                        step="0.1"
                        value={config.cameraDistanceSineSpeed}
                        onChange={(e) => handleChange('cameraDistanceSineSpeed', parseFloat(e.target.value))}
                        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-[10px] text-gray-400">Sine Amplitude</label>
                        <span className="text-[10px] text-gray-400">{config.cameraDistanceSineAmplitude.toFixed(1)}</span>
                    </div>
                    <input
                        type="range"
                        min="0.1"
                        max="20.0"
                        step="0.5"
                        value={config.cameraDistanceSineAmplitude}
                        onChange={(e) => handleChange('cameraDistanceSineAmplitude', parseFloat(e.target.value))}
                        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>
               </div>
            )}
          </div>

        </div>

        {/* --- OVERLAY SECTION --- */}
        <div className="pt-2">
          <div className="flex justify-between items-center border-b border-white/10 pb-2 mb-4">
             <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest">Overlay Mask</h3>
             <input
              type="checkbox"
              checked={config.overlay.visible}
              onChange={(e) => handleOverlayChange('visible', e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-green-500 focus:ring-green-500"
            />
          </div>
          
          {config.overlay.visible && (
            <>
              {/* Image Selection */}
              <div className="mb-4 bg-white/5 p-2 rounded">
                <label className="text-xs text-gray-300 font-medium block mb-2">Image Source</label>
                
                {/* File Upload */}
                <input 
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                            const url = URL.createObjectURL(e.target.files[0]);
                            handleOverlayChange('imageSrc', url);
                        }
                    }}
                    className="w-full text-[10px] text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:bg-gray-700 file:text-white hover:file:bg-gray-600 cursor-pointer mb-2"
                />
                
                {/* URL Input */}
                <input 
                    type="text"
                    placeholder="or type file name (e.g. ./mask.png)"
                    value={config.overlay.imageSrc}
                    onChange={(e) => handleOverlayChange('imageSrc', e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded px-2 py-1 text-[10px] text-gray-300 focus:outline-none focus:border-green-500"
                />
              </div>

               {/* SIZE X / Y */}
               <div className="mb-4 flex gap-4">
                <div className="flex-1">
                    <label className="text-[10px] text-gray-300 font-medium block mb-1">Base Width (vmin)</label>
                    <input
                    type="range"
                    min="10"
                    max="150"
                    step="1"
                    value={config.overlay.sizeX}
                    onChange={(e) => handleOverlayChange('sizeX', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                    <div className="text-right text-[8px] text-gray-500 mt-1">{config.overlay.sizeX}vmin</div>
                </div>
                <div className="flex-1">
                    <label className="text-[10px] text-gray-300 font-medium block mb-1">Base Height (vmin)</label>
                    <input
                    type="range"
                    min="10"
                    max="150"
                    step="1"
                    value={config.overlay.sizeY}
                    onChange={(e) => handleOverlayChange('sizeY', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                    <div className="text-right text-[8px] text-gray-500 mt-1">{config.overlay.sizeY}vmin</div>
                </div>
              </div>

              {/* Opacity */}
              <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <label className="text-xs text-gray-300 font-medium">Opacity</label>
                  <span className="text-xs text-green-300 font-mono">{config.overlay.opacity.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={config.overlay.opacity}
                  onChange={(e) => handleOverlayChange('opacity', parseFloat(e.target.value))}
                  className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                />
              </div>

               {/* Audio Scale Reactivity */}
               <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <label className="text-xs text-gray-300 font-medium">Music Pulse Strength</label>
                  <span className="text-xs text-pink-300 font-mono">{config.overlay.audioScaleStrength.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="2.0"
                  step="0.05"
                  value={config.overlay.audioScaleStrength}
                  onChange={(e) => handleOverlayChange('audioScaleStrength', parseFloat(e.target.value))}
                  className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                />
                {/* Frequency Range Slider */}
                <div className="mt-2">
                    <label className="text-[10px] text-gray-400 mb-1 block">Frequency Range</label>
                    <FrequencyRangeSlider 
                        min={0} 
                        max={20000} 
                        value={config.overlay.audioScaleFrequencyRange} 
                        onChange={(val) => handleOverlayChange('audioScaleFrequencyRange', val)}
                    />
                </div>
              </div>

               {/* Scale X / Y */}
              <div className="mb-4 flex gap-4">
                <div className="flex-1">
                    <label className="text-[10px] text-gray-300 font-medium block mb-1">Scale X (Zoom)</label>
                    <input
                    type="range"
                    min="0.1"
                    max="3.0"
                    step="0.1"
                    value={config.overlay.scaleX}
                    onChange={(e) => handleOverlayChange('scaleX', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                </div>
                <div className="flex-1">
                    <label className="text-[10px] text-gray-300 font-medium block mb-1">Scale Y (Zoom)</label>
                    <input
                    type="range"
                    min="0.1"
                    max="3.0"
                    step="0.1"
                    value={config.overlay.scaleY}
                    onChange={(e) => handleOverlayChange('scaleY', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                </div>
              </div>

              {/* Offset X / Y */}
              <div className="mb-4 flex gap-4">
                <div className="flex-1">
                    <label className="text-[10px] text-gray-300 font-medium block mb-1">Pos X (px)</label>
                    <input
                    type="range"
                    min="-500"
                    max="500"
                    step="10"
                    value={config.overlay.offsetX}
                    onChange={(e) => handleOverlayChange('offsetX', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                </div>
                <div className="flex-1">
                    <label className="text-[10px] text-gray-300 font-medium block mb-1">Pos Y (px)</label>
                    <input
                    type="range"
                    min="-500"
                    max="500"
                    step="10"
                    value={config.overlay.offsetY}
                    onChange={(e) => handleOverlayChange('offsetY', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                </div>
              </div>
            </>
          )}
        </div>

        {/* --- MATERIAL SECTION --- */}
        <div className="pt-2">
          <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest border-b border-white/10 pb-2 mb-4">Material Properties</h3>
          
          {/* Transparency Toggle */}
          <div className="mb-4 flex items-center justify-between">
            <label className="text-xs text-gray-300 font-medium cursor-pointer" htmlFor="transparent-toggle">
              Transparent / Liquid Mode
            </label>
            <input
              id="transparent-toggle"
              type="checkbox"
              checked={config.material.isTransparent}
              onChange={(e) => handleMaterialChange('isTransparent', e.target.checked)}
              className="w-5 h-5 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
            />
          </div>

          {/* Fresnel Power */}
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <label className="text-xs text-gray-300 font-medium">Fresnel (0-10)</label>
              <span className="text-xs text-blue-300 font-mono">{config.material.fresnelPower.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="10.0"
              step="0.1"
              value={config.material.fresnelPower}
              onChange={(e) => handleMaterialChange('fresnelPower', parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* IOR */}
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <label className="text-xs text-gray-300 font-medium">IOR (0-4)</label>
              <span className="text-xs text-blue-300 font-mono">{config.material.ior.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="4.0"
              step="0.01"
              value={config.material.ior}
              onChange={(e) => handleMaterialChange('ior', parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Shininess */}
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <label className="text-xs text-gray-300 font-medium">Glossiness (0-400)</label>
              <span className="text-xs text-blue-300 font-mono">{config.material.shininess.toFixed(0)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="400.0"
              step="1.0"
              value={config.material.shininess}
              onChange={(e) => handleMaterialChange('shininess', parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Reflectivity */}
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <label className="text-xs text-gray-300 font-medium">Reflectivity (0-10)</label>
              <span className="text-xs text-blue-300 font-mono">{config.material.reflectivity.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="10.0"
              step="0.1"
              value={config.material.reflectivity}
              onChange={(e) => handleMaterialChange('reflectivity', parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Density */}
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <label className="text-xs text-gray-300 font-medium">Density</label>
              <span className="text-xs text-blue-300 font-mono">{config.material.density.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="2.0"
              step="0.05"
              value={config.material.density}
              onChange={(e) => handleMaterialChange('density', parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>


        <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest border-b border-white/10 pb-2">Audio Reactivity</h3>
        
        {/* Sound Sensitivity (Master) */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-white font-bold tracking-wider">INPUT SENSITIVITY</label>
            <span className="text-xs text-cyan-400 font-mono">{config.soundSensitivity.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="5.0"
            step="0.1"
            value={config.soundSensitivity}
            onChange={(e) => handleChange('soundSensitivity', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        {/* Min Radius */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-white font-bold tracking-wider">MIN BLOB RADIUS</label>
            <span className="text-xs text-purple-400 font-mono">{config.minBlobRadius.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.05"
            value={config.minBlobRadius}
            onChange={(e) => handleChange('minBlobRadius', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
        </div>

         {/* Sine Modulation */}
         <div>
          <div className="flex items-center justify-between mb-2">
             <label className="text-xs text-gray-300 font-medium flex items-center gap-2">
                <input 
                    type="checkbox"
                    checked={config.useSineModulation}
                    onChange={(e) => handleChange('useSineModulation', e.target.checked)}
                    className="w-4 h-4 rounded bg-gray-700 border-gray-600 text-pink-500"
                />
                Use Sine Pulse (Breathing)
             </label>
            <span className="text-xs text-pink-400 font-mono">
                {config.useSineModulation ? 'ON' : 'OFF'}
            </span>
          </div>
          {config.useSineModulation && (
             <div className="pl-4 border-l border-white/10">
                <div className="flex justify-between mb-1">
                    <label className="text-[10px] text-gray-400">Pulse Speed</label>
                    <span className="text-[10px] text-gray-400">{config.sineSpeed.toFixed(1)}</span>
                </div>
                <input
                    type="range"
                    min="0.1"
                    max="10.0"
                    step="0.1"
                    value={config.sineSpeed}
                    onChange={(e) => handleChange('sineSpeed', parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                />
             </div>
          )}
        </div>

        {/* Impulse (Brownian) */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-gray-300 font-medium">Impulse (Chaos)</label>
            <span className="text-xs text-pink-400 font-mono">{config.audioImpulseStrength.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="100.0"
            step="0.01"
            value={config.audioImpulseStrength}
            onChange={(e) => handleChange('audioImpulseStrength', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
          <div className="mt-2">
            <label className="text-[10px] text-gray-400 mb-1 block">Frequency Range</label>
            <FrequencyRangeSlider 
                min={0} 
                max={20000} 
                value={config.audioImpulseFrequencyRange} 
                onChange={(val) => handleChange('audioImpulseFrequencyRange', val)}
            />
          </div>
        </div>

        {/* Scale */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-gray-300 font-medium">Scale Pulse (Blobs)</label>
            <span className="text-xs text-pink-400 font-mono">{config.audioScaleStrength.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="2.0"
            step="0.01"
            value={config.audioScaleStrength}
            onChange={(e) => handleChange('audioScaleStrength', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
           <div className="mt-2">
            <label className="text-[10px] text-gray-400 mb-1 block">Frequency Range</label>
            <FrequencyRangeSlider 
                min={0} 
                max={20000} 
                value={config.audioScaleFrequencyRange} 
                onChange={(val) => handleChange('audioScaleFrequencyRange', val)}
            />
          </div>
        </div>

        {/* Gravity Scale */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-gray-300 font-medium">Gravity Impact</label>
            <span className="text-xs text-pink-400 font-mono">{config.audioGravityStrength.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="5.0"
            step="0.1"
            value={config.audioGravityStrength}
            onChange={(e) => handleChange('audioGravityStrength', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
           <div className="mt-2">
            <label className="text-[10px] text-gray-400 mb-1 block">Frequency Range</label>
            <FrequencyRangeSlider 
                min={0} 
                max={20000} 
                value={config.audioGravityFrequencyRange} 
                onChange={(val) => handleChange('audioGravityFrequencyRange', val)}
            />
          </div>
        </div>

        {/* Movement Acceleration */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-gray-300 font-medium">Speed Boost</label>
            <span className="text-xs text-pink-400 font-mono">{config.audioMovementStrength.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1000.0"
            step="0.01"
            value={config.audioMovementStrength}
            onChange={(e) => handleChange('audioMovementStrength', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
          <div className="mt-2">
            <label className="text-[10px] text-gray-400 mb-1 block">Frequency Range</label>
            <FrequencyRangeSlider 
                min={0} 
                max={20000} 
                value={config.audioMovementFrequencyRange} 
                onChange={(val) => handleChange('audioMovementFrequencyRange', val)}
            />
          </div>
        </div>

        {/* Time Speed */}
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-gray-300 font-medium">Time Warp</label>
            <span className="text-xs text-pink-400 font-mono">{config.audioTimeStrength.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="3.0"
            step="0.1"
            value={config.audioTimeStrength}
            onChange={(e) => handleChange('audioTimeStrength', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
          <div className="mt-2">
            <label className="text-[10px] text-gray-400 mb-1 block">Frequency Range</label>
            <FrequencyRangeSlider 
                min={0} 
                max={20000} 
                value={config.audioTimeFrequencyRange} 
                onChange={(val) => handleChange('audioTimeFrequencyRange', val)}
            />
          </div>
        </div>

        {/* Palette Config */}
        <div className="pt-4 border-t border-white/10">
          <h3 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Metaball Config</h3>
          
          {renderConfigSection(0, "Type A")}
          {renderConfigSection(1, "Type B")}
          {renderConfigSection(2, "Type C")}
        </div>

      </div>
    </div>
  );
};