export interface BlobData {
  position: [number, number, number];
  velocity: [number, number, number];
  radius: number;
  originalRadius: number; // For elastic scaling based on audio
  type: number; // 0-2 (Matter), 3-5 (Anti-Matter counterparts)
}

export enum LiquidColor {
  WATER = 'water',
  MERCURY = 'mercury',
  MAGMA = 'magma',
  OIL = 'oil'
}

export interface GradientConfig {
  start: string; // Hex color
  end: string;   // Hex color
}

export interface MaterialConfig {
  ior: number;          // Index of Refraction (1.0 - 2.0)
  shininess: number;    // Specular hardness (10.0 - 200.0)
  reflectivity: number; // Specular intensity (0.0 - 5.0)
  density: number;      // Internal color density/absorption (0.0 - 3.0)
  isTransparent: boolean; // Toggle for liquid/glass mode
  fresnelPower: number;   // Rim light sharpness (0.5 - 5.0)
}

export interface OverlayConfig {
  visible: boolean;
  opacity: number;
  sizeX: number; // CSS Width %
  sizeY: number; // CSS Height %
  scaleX: number;
  scaleY: number;
  offsetX: number;
  offsetY: number;
  imageSrc: string; // Path to image or Data URI
  audioScaleStrength: number; // How much the mask scales with bass
  audioScaleFrequencyRange: [number, number]; // [minHz, maxHz]
}

export interface SimulationConfig {
  // Base Physics (Hidden defaults)
  speed: number;       
  initialSpeed: number; 
  // Replaced blobCount with granular counts per type (0, 1, 2)
  // Each count represents PAIRS (Matter + AntiMatter)
  typeCounts: [number, number, number]; 
  smoothness: number;
  gravityStrength: number;
  interactionStrength: number;
  colorTheme: LiquidColor;
  
  // Scene Settings
  cameraRotationSpeed: number;
  cameraDistance: number;
  // Camera Sine Modulation
  useCameraDistanceSine: boolean;
  cameraDistanceSineSpeed: number;
  cameraDistanceSineAmplitude: number;

  // Material / Glass Settings
  material: MaterialConfig;

  // Overlay Settings
  overlay: OverlayConfig;

  // Audio Reactivity Controls
  soundSensitivity: number;  // Global gain
  
  audioImpulseStrength: number; // Random brownian motion
  audioImpulseFrequencyRange: [number, number];

  audioScaleStrength: number;   // Size pulsation
  audioScaleFrequencyRange: [number, number];

  audioGravityStrength: number; // Gravity boost
  audioGravityFrequencyRange: [number, number];

  audioMovementStrength: number; // Velocity boost
  audioMovementFrequencyRange: [number, number];

  audioTimeStrength: number;    // Time warping
  audioTimeFrequencyRange: [number, number];
  
  // New Controls
  minBlobRadius: number;    // Minimum allowed size multiplier (0.0 - 1.0)
  useSineModulation: boolean; // Enable sine wave breathing
  sineSpeed: number;        // Speed of sine wave

  // Palette: 0-2 Matter, 3-5 Anti-Matter
  palette: {
    0: GradientConfig;
    1: GradientConfig;
    2: GradientConfig;
    3: GradientConfig;
    4: GradientConfig;
    5: GradientConfig;
  };
}

export interface Preset {
  id: string;
  name: string;
  config: SimulationConfig;
  thumbnail?: string; // Optional override, otherwise use overlay.imageSrc
}