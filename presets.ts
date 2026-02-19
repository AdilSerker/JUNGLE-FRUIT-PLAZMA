import { Preset, LiquidColor } from './types';

const CITRUS_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/lemon_transparency_mask.png";
const MONSTERA_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/monstera_transparency_mask.png";
const GRANAT_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/granat_mask.png";
const GRANAT_2_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/grape2.png";
const GRAPE_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/grape.png";
const PINEAPPLE_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/pineapple.png";
const PINEAPPLE_MASK2 = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/pineapple2.png";
const PINEAPPLE_MASK3 = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/pineapple3.png";
const APPLE_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/apple.png";
const KIWI_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/kiwi.png";
const PEAR_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/pear.png";
const RASSBERRY_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/rassberry.png";
const AVOCADO_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/avocado.png";
const CARAMBOLA_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/carambola.png";
const DURIAN_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/durian.png";
const FULL_LEMON_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/full_lemon.png";
const HALF_LEMON_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/half_lemon.png";
const HALF_LEMON_MASK2 = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/half_lemon2.png";
const LICHI_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/lichi.png";
const MELON_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/melon.png";
const ORANGE_MASK = "https://cdn.jsdelivr.net/gh/AdilSerker/assets@main/orange.png";

// Shared base config with default material settings
const BASE_CONFIG = {
  initialSpeed: 0,
  speed: 0.3,
  smoothness: 1.0,
  gravityStrength: 0.002,
  interactionStrength: 0.0005,
  colorTheme: LiquidColor.WATER,
  cameraRotationSpeed: 0.2,
  cameraDistance: 24,
  useCameraDistanceSine: false,
  cameraDistanceSineSpeed: 0.5,
  cameraDistanceSineAmplitude: 5.0,
  soundSensitivity: 1.0,
  
  // Audio Configs (Tuple types implied by usage)
  audioImpulseStrength: 15.0,
  audioImpulseFrequencyRange: [3000, 12000] as [number, number],
  
  audioScaleStrength: 0.3,
  audioScaleFrequencyRange: [400, 3000] as [number, number],
  
  audioGravityStrength: 0.5,
  audioGravityFrequencyRange: [3000, 12000] as [number, number],
  
  audioMovementStrength: 0.5,
  audioMovementFrequencyRange: [3000, 12000] as [number, number],
  
  audioTimeStrength: 0.0,
  audioTimeFrequencyRange: [12000, 20000] as [number, number],
  
  minBlobRadius: 0.5,
  useSineModulation: false,
  sineSpeed: 2.0,
  material: {
    ior: 2,
    shininess: 200.0,
    reflectivity: 5.0,
    density: 0.3,
    isTransparent: true,
    fresnelPower: 5.0,
  },
};

export const PRESETS: Preset[] = [
  {
    id: 'monstera',
    name: 'Monstera',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Slow, organic, "growing" feel.
      speed: 0.15,
      gravityStrength: 0.001, 
      smoothness: 1.3,
      interactionStrength: 0.0005,
      cameraRotationSpeed: 0.2,
      cameraDistance: 24,
      useCameraDistanceSine: false,
      cameraDistanceSineSpeed: 0.5,
      cameraDistanceSineAmplitude: 5,
      soundSensitivity: 3.2,
      audioImpulseStrength: 24.45,
      audioImpulseFrequencyRange: [
        3000,
        12000
      ],
      audioScaleStrength: 0.12,
      audioScaleFrequencyRange: [
        400,
        3000
      ],
      audioGravityStrength: 0.5,
      audioGravityFrequencyRange: [
        3000,
        12000
      ],
      audioMovementStrength: 248.71,
      audioMovementFrequencyRange: [
        3000,
        12000
      ],
      audioTimeStrength: 1.8,
      audioTimeFrequencyRange: [
        12000,
        20000
      ],
      "minBlobRadius": 0.35, 
      sineSpeed: 0.8, 
      typeCounts: [3, 3, 3],
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 60,
        sizeY: 60,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: MONSTERA_MASK,
        audioScaleStrength: 0.15,
        audioScaleFrequencyRange: [60, 250],
      },
      palette: {
        // --- MATTER: Deep Jungle Greens ---
        0: { start: '#002400', end: '#004d00' },  // Deep Forest
        1: { start: '#006400', end: '#228b22' },  // Lush Green
        2: { start: '#32cd32', end: '#adff2f' },  // Bright Lime/Sunlight

        // --- ANTI-MATTER: Tropical Fruits ---
        3: { start: '#ff8c00', end: '#ffa500' },  // Papaya/Mango Orange
        4: { start: '#ff1493', end: '#ff69b4' },  // Dragonfruit Pink
        5: { start: '#800080', end: '#9932cc' },  // Passion Fruit Purple
      }
    }
  },
  {
    id: 'citrus',
    name: 'Citrus',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Fast, fizzy, energetic.
      soundSensitivity: 1.5,
      speed: 0.5, 
      audioImpulseStrength: 40.0, 
      smoothness: 0.7, 
      interactionStrength: 0.001, 
      typeCounts: [3, 3, 3],
      cameraRotationSpeed: -0.4,
      cameraDistance: 20,
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 50,
        sizeY: 50,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: CITRUS_MASK,
        audioScaleStrength: 0.3, 
        audioScaleFrequencyRange: [100, 500],
      },
      palette: {
        // --- ALL CITRUS PALETTE (6 Slots) ---
        // 0: Blood Orange (Deep Red/Orange)
        0: { start: '#8b0000', end: '#ff4500' }, 
        // 1: Classic Orange
        1: { start: '#ff8c00', end: '#ffa500' }, 
        // 2: Tangerine / Mandarin (Bright)
        2: { start: '#ff7f50', end: '#ffd700' }, 

        // 3: Lemon (Yellow)
        3: { start: '#ffff00', end: '#ffffe0' }, 
        // 4: Lime (Green)
        4: { start: '#32cd32', end: '#adff2f' }, 
        // 5: Grapefruit (Pink/Coral)
        5: { start: '#ff6347', end: '#ffb6c1' }, 
      }
    }
  },
  {
    id: 'pineaple',
    name: 'Pineapple',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Viscous, jammy.
      soundSensitivity: 1.2,
      speed: 0.25,
      smoothness: 1.1,
      sineSpeed: 3.0, 
      audioTimeStrength: 1.5, 
      typeCounts: [3, 3, 3],
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 45,
        sizeY: 60,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: PINEAPPLE_MASK,
        audioScaleStrength: 0.28,
        audioScaleFrequencyRange: [60, 400],
      },
      palette: {
        // --- MATTER: Berry Mix ---
        0: { start: '#2e0854', end: '#4b0082' }, 
        1: { start: '#dc143c', end: '#ff007f' }, 
        2: { start: '#483d8b', end: '#6a5acd' }, 

        // --- ANTI-MATTER: Toxic Slime ---
        3: { start: '#7fff00', end: '#00ff00' }, 
        4: { start: '#00fa9a', end: '#00ff7f' }, 
        5: { start: '#ffff00', end: '#ffd700' }, 
      }
    }
  },
  {
    id: 'granat',
    name: 'Pomegranate',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Heavy, dense.
      soundSensitivity: 1.0,
      speed: 0.2,
      gravityStrength: 0.008, 
      audioGravityStrength: 0.3, 
      minBlobRadius: 0.3, 
      smoothness: 0.8, 
      typeCounts: [3, 3, 3],
      cameraDistance: 16,
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 55,
        sizeY: 55,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 30,
        imageSrc: GRANAT_MASK,
        audioScaleStrength: 0.15,
        audioScaleFrequencyRange: [300, 1000],
      },
      palette: {
        // --- MATTER: Deep Red Tones ---
        0: { start: '#1a0505', end: '#330000' }, // Black Cherry / Dried Blood
        1: { start: '#660000', end: '#800000' }, // Maroon / Deep Wine
        2: { start: '#b22222', end: '#cd5c5c' }, // Firebrick / Indian Red

        // --- ANTI-MATTER: Bright Red Tones (No Contrast Colors) ---
        3: { start: '#ff0000', end: '#dc143c' }, // Pure Red / Crimson
        4: { start: '#ff4500', end: '#ff6347' }, // Orange Red / Tomato
        5: { start: '#660000', end: '#800000' }, // Maroon / Deep Wine
      }
    }
  },
  {
    id: 'grape',
    name: 'Grape',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Spiky, rough, tropical.
      soundSensitivity: 1.3,
      speed: 0.35,
      smoothness: 0.5, // Low smoothness = Spiky/Defined blobs
      audioImpulseStrength: 25.0, 
      typeCounts: [3, 3, 3],
      cameraRotationSpeed: 0.3,
      cameraDistance: 20,
      palette: {
            0: {
                  start: "#ffd700",
                  end: "#daa520"
            },
            1: {
                  start: "#5b138b",
                  end: "#3c00e0"
            },
            2: {
                  start: "#228b22",
                  end: "#32cd32"
            },
            3: {
                  start: "#007045",
                  end: "#5e8000"
            },
            4: {
                  start: "#4400ff",
                  end: "#002b80"
            },
            5: {
                  start: "#8b4513",
                  end: "#cd853f"
            }
      },
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 100,
        sizeY: 100,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: GRAPE_MASK,
        audioScaleStrength: 0.25,
        audioScaleFrequencyRange: [20, 200],
      },
    }
  },
  {
    id: 'apple',
    name: 'Apple',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Heavy (Newtonian), Bouncy, Shiny.
      soundSensitivity: 1.1,
      speed: 0.3,
      smoothness: 0.9, // Round but distinct blobs
      gravityStrength: 0.005, // Heavier gravity than standard
      audioGravityStrength: 0.8, // Strong reaction to bass by falling/bouncing
      typeCounts: [3, 3, 3],
      cameraDistance: 18,

      palette: {
        // --- MATTER: The Reds (Red Delicious/Fuji) ---
        0: { start: '#5e0000', end: '#8b0000' }, // Dark Cherry / Stem
        1: { start: '#ff0000', end: '#ff4500' }, // Classic Bright Red
        2: { start: '#dc143c', end: '#ff6347' }, // Crimson / Tomato

        // --- ANTI-MATTER: The Greens & Golds (Granny Smith/Golden) ---
        3: { start: '#228b22', end: '#006400' }, // Forest Green
        4: { start: '#7cfc00', end: '#32cd32' }, // Bright Lime
        5: { start: '#ffd700', end: '#fffacd' }, // Golden / Pale Yellow
      },
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 50, 
        sizeY: 45,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: APPLE_MASK,
        audioScaleStrength: 0.22, 
        audioScaleFrequencyRange: [40, 250], // Reacts to Kick
      },
    }
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Fuzzy, Tart, energetic high-frequency reaction (Seeds shaking)
      soundSensitivity: 1.4,
      speed: 0.4,
      smoothness: 0.7, // Slightly rougher surface (fuzzy skin texture)
      audioImpulseStrength: 30.0, // High chaotic movement for "seeds"
      audioImpulseFrequencyRange: [2000, 10000], // Reacts to snares/hats
      typeCounts: [3, 3, 3],
      cameraDistance: 19,
      palette: {
            0: {
                  start: "#76ff03",
                  end: "#ccff90"
            },
            1: {
                  start: "#46e260",
                  end: "#64dd17"
            },
            2: {
                  start: "#cce605",
                  end: "#c8ff00"
            },
            3: {
                  start: "#05ff93",
                  end: "#054a61"
            },
            4: {
                  start: "#178250",
                  end: "#047147"
            },
            5: {
                  start: "#01650d",
                  end: "#014b46"
            }
      },
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 40,
        sizeY: 45,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: KIWI_MASK,
        audioScaleStrength: 0.2,
        audioScaleFrequencyRange: [100, 800],
      },
    }
  },
  {
    id: 'pear',
    name: 'Pear',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Waxy, Soft, Viscous (Liquid Pear)
      typeCounts: [3, 3, 3],
      initialSpeed: 0,
      speed: 0.25,
      smoothness: 1.2,
      gravityStrength: 0.003,
      interactionStrength: 0.0005,
      cameraRotationSpeed: 0.2,
      cameraDistance: 22,
      useCameraDistanceSine: false,
      cameraDistanceSineSpeed: 0.5,
      cameraDistanceSineAmplitude: 5,
      soundSensitivity: 3.5,
      audioImpulseStrength: 36.11,
      audioImpulseFrequencyRange: [
        3000,
        12000
      ],
      audioScaleStrength: 0.23,
      audioScaleFrequencyRange: [
        400,
        3000
      ],
      audioGravityStrength: 2.1,
      audioGravityFrequencyRange: [
        3000,
        12000
      ],
      audioMovementStrength: 242.3,
      audioMovementFrequencyRange: [
        3000,
        12000
      ],
      audioTimeStrength: 1.4,
      audioTimeFrequencyRange: [
        12000,
        20000
      ],
      minBlobRadius: 0.15,
      sineSpeed: 2,
      overlay: {
        visible: true,
        opacity: 1,
        sizeX: 50,
        sizeY: 55,
        scaleX: 1,
        scaleY: 1,
        offsetX: 0,
        offsetY: -50,
        imageSrc: PEAR_MASK,
        audioScaleStrength: 0.25,
        audioScaleFrequencyRange: [
          60,
          400
        ]
      },
      palette: {
            0: {
                  start: "#e5d76f",
                  end: "#d4a732"
            },
            1: {
                  start: "#9ccd32",
                  end: "#35751a"
            },
            2: {
                  start: "#788921",
                  end: "#e5d76f"
            },
            3: {
                  start: "#e4ff1a",
                  end: "#cd6831"
            },
            4: {
                  start: "#149916",
                  end: "#788921"
            },
            5: {
                  start: "#e5a571",
                  end: "#de561b"
            }
      },
    }
  },
  {
    id: 'rassberry',
    name: 'Raspberry',
    config: {
      ...BASE_CONFIG,
      initialSpeed: 0,
      speed: 0.4,
      smoothness: 0.65,
      gravityStrength: 0.002,
      interactionStrength: 0.001,
      cameraRotationSpeed: 0.2,
      cameraDistance: 25,
      useCameraDistanceSine: false,
      cameraDistanceSineSpeed: 0.5,
      cameraDistanceSineAmplitude: 5,
      soundSensitivity: 1.6,
      audioImpulseStrength: 53.34,
      audioImpulseFrequencyRange: [
            2000,
            10000
      ],
      audioScaleStrength: 0.15,
      audioScaleFrequencyRange: [
            50,
            400
      ],
      audioGravityStrength: 0.6,
      audioGravityFrequencyRange: [
            3000,
            12000
      ],
      audioMovementStrength: 127.38,
      audioMovementFrequencyRange: [
            3000,
            12000
      ],
      audioTimeStrength: 0,
      audioTimeFrequencyRange: [
            12000,
            20000
      ],
      minBlobRadius: 0.2,
      useSineModulation: false,
      sineSpeed: 2,
      material: {
            ior: 2,
            shininess: 200,
            reflectivity: 5,
            density: 0.3,
            isTransparent: true,
            fresnelPower: 5
      },
      typeCounts: [
            5,
            7,
            3
      ],
      overlay: {
            visible: true,
            opacity: 1,
            sizeX: 90,
            sizeY: 90,
            scaleX: 1,
            scaleY: 1,
            offsetX: 0,
            offsetY: 0,
            imageSrc: RASSBERRY_MASK,
            audioScaleStrength: 0.35,
            audioScaleFrequencyRange: [
                  60,
                  500
            ]
      },
      palette: {
            0: {
                  start: "#f5479e",
                  end: "#7e2546"
            },
            1: {
                  start: "#ff0f27",
                  end: "#ff1493"
            },
            2: {
                  start: "#ff69b4",
                  end: "#ffb6c1"
            },
            3: {
                  start: "#f00018",
                  end: "#800080"
            },
            4: {
                  start: "#f50f3d",
                  end: "#ff0000"
            },
            5: {
                  start: "#e81717",
                  end: "#8a0022"
            }
      }

    }
  },
  {
    id: 'avocado',
    name: 'Avocado',
    config: {
      ...BASE_CONFIG,
      initialSpeed: 0,
      speed: 0.18,
      smoothness: 1.4,
      gravityStrength: 0.003,
      interactionStrength: 0.0008,
      cameraRotationSpeed: 0.15,
      cameraDistance: 22,
      useCameraDistanceSine: false,
      cameraDistanceSineSpeed: 0.2,
      cameraDistanceSineAmplitude: 2,
      soundSensitivity: 1.4,
      audioImpulseStrength: 12.76,
      audioImpulseFrequencyRange: [
            200,
            800
      ],
      audioScaleStrength: 0.17,
      audioScaleFrequencyRange: [
            20,
            1446.6092644215034
      ],
      audioGravityStrength: 1.3,
      audioGravityFrequencyRange: [
            20,
            100
      ],
      audioMovementStrength: 30.88,
      audioMovementFrequencyRange: [
            3000,
            12000
      ],
      audioTimeStrength: 0,
      audioTimeFrequencyRange: [
            12000,
            20000
      ],
      minBlobRadius: 0.55,
      useSineModulation: false,
      sineSpeed: 0.1,
      material: {
            ior: 2,
            shininess: 200,
            reflectivity: 5,
            density: 0.3,
            isTransparent: true,
            fresnelPower: 5
      },
      typeCounts: [
            3,
            4,
            4
      ],
      overlay: {
            visible: true,
            opacity: 1,
            sizeX: 55,
            sizeY: 60,
            scaleX: 1,
            scaleY: 1,
            offsetX: 0,
            offsetY: 0,
            imageSrc: AVOCADO_MASK,
            audioScaleStrength: 0.15,
            audioScaleFrequencyRange: [
                  20,
                  200
            ]
      },
      palette: {
            0: {
                  start: "#568203",
                  end: "#cbff0f"
            },
            1: {
                  start: "#c2c219",
                  end: "#f4f476"
            },
            2: {
                  start: "#9acd32",
                  end: "#adff2f"
            },
            3: {
                  start: "#4f925c",
                  end: "#5d4037"
            },
            4: {
                  start: "#53b800",
                  end: "#b7d747"
            },
            5: {
                  start: "#556b2f",
                  end: "#4d4d00"
            }
      }

    }
  },
  {
    id: 'carambola',
    name: 'Carambola',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Crisp, Angular, Floating.
      // Starfruit has sharp ridges, so we use lower smoothness to keep blobs distinct.
      speed: 0.3,
      smoothness: 0.6, // Sharp blending for "star" edges
      gravityStrength: 0.001, // Light, floating feel
      interactionStrength: 0.001, // Moderate interaction
      
      cameraDistance: 21,
      cameraRotationSpeed: 0.25,

      soundSensitivity: 1.3,
      
      // Reactive to mids/highs (Crisp texture)
      audioImpulseStrength: 22.0, 
      audioImpulseFrequencyRange: [1000, 6000],
      
      audioScaleStrength: 0.25,
      audioScaleFrequencyRange: [100, 800],

      typeCounts: [3, 3, 3],
      
      // MATERIAL: Inherited from BASE_CONFIG (Glossy/Glassy) - DO NOT TOUCH as per instructions.

      overlay: {
            visible: true,
            opacity: 1.0,
            sizeX: 60,
            sizeY: 60,
            scaleX: 1.0,
            scaleY: 1.0,
            offsetX: 0,
            offsetY: 0,
            imageSrc: CARAMBOLA_MASK,
            audioScaleStrength: 0.2,
            audioScaleFrequencyRange: [60, 400]
      },
      palette: {
            // MATTER: The Bright Yellow Flesh
            0: { start: "#fff700", end: "#ffeb3b" }, // Lemon Yellow -> Bright Yellow
            1: { start: "#c6ff00", end: "#aeea00" }, // Lime Accent -> Chartreuse
            2: { start: "#ffd600", end: "#ffab00" }, // Amber/Gold (Ripe spots)

            // ANTI-MATTER: The Green Ridges & Edges
            3: { start: "#76ff03", end: "#64dd17" }, // Neon Green (Edges)
            4: { start: "#ffff00", end: "#ffffff" }, // Highlights
            5: { start: "#fbc02d", end: "#f57f17" }, // Darker Yellow/Orange Ridge
      }
    }
  },
  {
    id: 'durian',
    name: 'Durian',
    config: {
      ...BASE_CONFIG,
      
      initialSpeed: 0,
      speed: 0.22,
      smoothness: 0.45,
      gravityStrength: 0.005,
      interactionStrength: 0.002,
      cameraRotationSpeed: 0.15,
      cameraDistance: 23,
      useCameraDistanceSine: false,
      cameraDistanceSineSpeed: 0.5,
      cameraDistanceSineAmplitude: 5,
      soundSensitivity: 4.9,
      audioImpulseStrength: 38.8,
      audioImpulseFrequencyRange: [
            20,
            6487.297993228508
      ],
      audioScaleStrength: 0.47,
      audioScaleFrequencyRange: [
            20,
            10810.916206853402
      ],
      audioGravityStrength: 0.4,
      audioGravityFrequencyRange: [
            20,
            10233.408646162572
      ],
      audioMovementStrength: 677.42,
      audioMovementFrequencyRange: [
            3000,
            12000
      ],
      audioTimeStrength: 0,
      audioTimeFrequencyRange: [
            12000,
            20000
      ],
      minBlobRadius: 0.35,
      useSineModulation: false,
      sineSpeed: 2,
      material: {
            ior: 2,
            shininess: 200,
            reflectivity: 5,
            density: 0.3,
            isTransparent: true,
            fresnelPower: 5
      },
      typeCounts: [
            3,
            3,
            3
      ],
      overlay: {
            visible: true,
            opacity: 1,
            sizeX: 65,
            sizeY: 65,
            scaleX: 1,
            scaleY: 1,
            offsetX: 0,
            offsetY: 0,
            imageSrc: DURIAN_MASK,
            audioScaleStrength: 0.15,
            audioScaleFrequencyRange: [
                  20,
                  150
            ]
      },
      palette: {
            0: {
                  start: "#ffecb3",
                  end: "#ffe082"
            },
            1: {
                  start: "#fff9c4",
                  end: "#fff59d"
            },
            2: {
                  start: "#fbc02d",
                  end: "#f9a825"
            },
            3: {
                  start: "#33691e",
                  end: "#558b2f"
            },
            4: {
                  start: "#827717",
                  end: "#9e9d24"
            },
            5: {
                  start: "#a1887f",
                  end: "#8d6e63"
            }
      }

    }
  },
  {
    id: 'full_lemon',
    name: 'FullLemon',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Zesty, Sour, High Tension (Fizzing)
      speed: 0.45, // Fast energetic movement
      smoothness: 0.85, // Liquid but distinct drops (Juice)
      gravityStrength: 0.002,
      interactionStrength: 0.001,
      cameraDistance: 20,
      
      soundSensitivity: 1.4,
      
      // High freq reaction (Fizz) - Reacts to Snares/Hats
      audioImpulseStrength: 30.0,
      audioImpulseFrequencyRange: [2500, 12000],

      // Pump on snares
      audioScaleStrength: 0.3,
      audioScaleFrequencyRange: [500, 3000],

      typeCounts: [3, 3, 3],
      
      // MATERIAL: Inherited from BASE_CONFIG (Standard Glass/Water) - DO NOT TOUCH.
      
      overlay: {
            visible: true,
            opacity: 1.0,
            sizeX: 60,
            sizeY: 60,
            scaleX: 1.0,
            scaleY: 1.0,
            offsetX: 0,
            offsetY: 0,
            imageSrc: FULL_LEMON_MASK,
            audioScaleStrength: 0.2,
            audioScaleFrequencyRange: [100, 1000]
      },
      palette: {
            // MATTER: Zesty Yellows
            0: { start: "#fff700", end: "#ffeb3b" }, // Bright Lemon
            1: { start: "#ffffee", end: "#fffacd" }, // Pith/White
            2: { start: "#cddc39", end: "#afb42b" }, // Greenish Yellow

            // ANTI-MATTER: Shadows & Accents
            3: { start: "#fbc02d", end: "#f9a825" }, // Deep Yellow
            4: { start: "#ffffff", end: "#fffde7" }, // Highlights
            5: { start: "#33691e", end: "#558b2f" }, // Leaf Green
      }

    }
  },
  {
    id: 'half_lemon',
    name: 'HalfLemon',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Zesty, Sour, High Tension (Fizzing)
      speed: 0.45, // Fast energetic movement
      smoothness: 0.85, // Liquid but distinct drops (Juice)
      gravityStrength: 0.002,
      interactionStrength: 0.001,
      cameraDistance: 20,
      
      soundSensitivity: 1.4,
      
      // High freq reaction (Fizz) - Reacts to Snares/Hats
      audioImpulseStrength: 30.0,
      audioImpulseFrequencyRange: [2500, 12000],

      // Pump on snares
      audioScaleStrength: 0.3,
      audioScaleFrequencyRange: [500, 3000],

      typeCounts: [3, 3, 3],
      
      // MATERIAL: Inherited from BASE_CONFIG (Standard Glass/Water) - DO NOT TOUCH.
      
      overlay: {
            visible: true,
            opacity: 1.0,
            sizeX: 60,
            sizeY: 60,
            scaleX: 1.0,
            scaleY: 1.0,
            offsetX: 0,
            offsetY: 0,
            imageSrc: HALF_LEMON_MASK,
            audioScaleStrength: 0.2,
            audioScaleFrequencyRange: [100, 1000]
      },
      palette: {
            // MATTER: Zesty Yellows
            0: { start: "#fff700", end: "#ffeb3b" }, // Bright Lemon
            1: { start: "#ffffee", end: "#fffacd" }, // Pith/White
            2: { start: "#cddc39", end: "#afb42b" }, // Greenish Yellow

            // ANTI-MATTER: Shadows & Accents
            3: { start: "#fbc02d", end: "#f9a825" }, // Deep Yellow
            4: { start: "#ffffff", end: "#fffde7" }, // Highlights
            5: { start: "#33691e", end: "#558b2f" }, // Leaf Green
      }

    }
  },
  {
    id: 'half_lemon_2',
    name: 'HalfLemon2',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Zesty, Sour, High Tension (Fizzing)
      speed: 0.45, // Fast energetic movement
      smoothness: 0.85, // Liquid but distinct drops (Juice)
      gravityStrength: 0.002,
      interactionStrength: 0.001,
      cameraDistance: 20,
      
      soundSensitivity: 1.4,
      
      // High freq reaction (Fizz) - Reacts to Snares/Hats
      audioImpulseStrength: 30.0,
      audioImpulseFrequencyRange: [2500, 12000],

      // Pump on snares
      audioScaleStrength: 0.3,
      audioScaleFrequencyRange: [500, 3000],

      typeCounts: [3, 3, 3],
      
      // MATERIAL: Inherited from BASE_CONFIG (Standard Glass/Water) - DO NOT TOUCH.
      
      overlay: {
            visible: true,
            opacity: 1.0,
            sizeX: 60,
            sizeY: 60,
            scaleX: 1.0,
            scaleY: 1.0,
            offsetX: 0,
            offsetY: 0,
            imageSrc: HALF_LEMON_MASK2,
            audioScaleStrength: 0.2,
            audioScaleFrequencyRange: [100, 1000]
      },
      palette: {
            // MATTER: Zesty Yellows
            0: { start: "#fff700", end: "#ffeb3b" }, // Bright Lemon
            1: { start: "#ffffee", end: "#fffacd" }, // Pith/White
            2: { start: "#cddc39", end: "#afb42b" }, // Greenish Yellow

            // ANTI-MATTER: Shadows & Accents
            3: { start: "#fbc02d", end: "#f9a825" }, // Deep Yellow
            4: { start: "#ffffff", end: "#fffde7" }, // Highlights
            5: { start: "#33691e", end: "#558b2f" }, // Leaf Green
      }

    }
  },
  {
    id: 'lichi',
    name: 'Lichi',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Energetic, Bumpy, Juicy (Like Grape/Citrus)
      // High sound sensitivity requested.
      soundSensitivity: 1.6, 
      speed: 0.4,
      smoothness: 0.65, // Lower smoothness for "drupelet" cluster texture
      gravityStrength: 0.002,
      interactionStrength: 0.001,
      
      // Active physics
      audioImpulseStrength: 35.0, // Chaotic movement (fizz/shake)
      audioImpulseFrequencyRange: [2000, 10000],
      audioScaleStrength: 0.35, 
      audioScaleFrequencyRange: [50, 400], 

      typeCounts: [3, 3, 3],
      cameraDistance: 25,

      // MATERIAL: Inherited from BASE_CONFIG (Glossy/Glassy) - DO NOT TOUCH.

      palette: {
            0: {
                  start: "#872657",
                  end: "#b03060"
            },
            1: {
                  start: "#e30b5d",
                  end: "#ff1493"
            },
            2: {
                  start: "#ff69b4",
                  end: "#ffb6c1"
            },
            3: {
                  start: "#4b0082",
                  end: "#800080"
            },
            4: {
                  start: "#ff6ab4",
                  end: "#a52b2a"
            },
            5: {
                  start: "#800000",
                  end: "#a52a2a"
            }
      },
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 45,
        sizeY: 45,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: LICHI_MASK,
        audioScaleStrength: 0.35,
        audioScaleFrequencyRange: [60, 500],
      },
    }
  },
  {
    id: 'melon',
    name: 'Melon',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Crisp, Angular, Floating.
      // Starfruit has sharp ridges, so we use lower smoothness to keep blobs distinct.
      speed: 0.3,
      smoothness: 0.6, // Sharp blending for "star" edges
      gravityStrength: 0.001, // Light, floating feel
      interactionStrength: 0.001, // Moderate interaction
      
      cameraDistance: 21,
      cameraRotationSpeed: 0.25,

      soundSensitivity: 1.3,
      
      // Reactive to mids/highs (Crisp texture)
      audioImpulseStrength: 22.0, 
      audioImpulseFrequencyRange: [1000, 6000],
      
      audioScaleStrength: 0.25,
      audioScaleFrequencyRange: [100, 800],

      typeCounts: [3, 3, 3],
      
      // MATERIAL: Inherited from BASE_CONFIG (Glossy/Glassy) - DO NOT TOUCH as per instructions.

      overlay: {
            visible: true,
            opacity: 1.0,
            sizeX: 50,
            sizeY: 50,
            scaleX: 1.0,
            scaleY: 1.0,
            offsetX: 0,
            offsetY: 0,
            imageSrc: MELON_MASK,
            audioScaleStrength: 0.2,
            audioScaleFrequencyRange: [60, 400]
      },
      palette: {
            // MATTER: The Bright Yellow Flesh
            0: { start: "#fff700", end: "#ffeb3b" }, // Lemon Yellow -> Bright Yellow
            1: { start: "#c6ff00", end: "#aeea00" }, // Lime Accent -> Chartreuse
            2: { start: "#ffd600", end: "#ffab00" }, // Amber/Gold (Ripe spots)

            // ANTI-MATTER: The Green Ridges & Edges
            3: { start: "#76ff03", end: "#64dd17" }, // Neon Green (Edges)
            4: { start: "#ffff00", end: "#ffffff" }, // Highlights
            5: { start: "#fbc02d", end: "#f57f17" }, // Darker Yellow/Orange Ridge
      }
    }
  },
  {
    id: 'orange',
    name: 'Orange',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Fast, fizzy, energetic.
      soundSensitivity: 1.5,
      speed: 0.5, 
      audioImpulseStrength: 40.0, 
      smoothness: 0.7, 
      interactionStrength: 0.001, 
      typeCounts: [3, 3, 3],
      cameraRotationSpeed: -0.4,
      cameraDistance: 20,
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 60,
        sizeY: 60,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: ORANGE_MASK,
        audioScaleStrength: 0.3, 
        audioScaleFrequencyRange: [100, 500],
      },
      palette: {
        // --- ALL CITRUS PALETTE (6 Slots) ---
        // 0: Blood Orange (Deep Red/Orange)
        0: { start: '#8b0000', end: '#ff4500' }, 
        // 1: Classic Orange
        1: { start: '#ff8c00', end: '#ffa500' }, 
        // 2: Tangerine / Mandarin (Bright)
        2: { start: '#ff7f50', end: '#ffd700' }, 

        // 3: Lemon (Yellow)
        3: { start: '#ffff00', end: '#ffffe0' }, 
        // 4: Lime (Green)
        4: { start: '#32cd32', end: '#adff2f' }, 
        // 5: Grapefruit (Pink/Coral)
        5: { start: '#ff6347', end: '#ffb6c1' }, 
      }
    }
  },
  {
    id: 'pineaple2',
    name: 'Pineapple2',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Viscous, jammy.
      soundSensitivity: 1.2,
      speed: 0.25,
      smoothness: 1.1,
      sineSpeed: 3.0, 
      audioTimeStrength: 1.5, 
      typeCounts: [3, 3, 3],
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 105,
        sizeY: 90,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: PINEAPPLE_MASK2,
        audioScaleStrength: 0.28,
        audioScaleFrequencyRange: [60, 400],
      },
      palette: {
        // --- MATTER: Berry Mix ---
        0: { start: '#2e0854', end: '#4b0082' }, 
        1: { start: '#dc143c', end: '#ff007f' }, 
        2: { start: '#483d8b', end: '#6a5acd' }, 

        // --- ANTI-MATTER: Toxic Slime ---
        3: { start: '#7fff00', end: '#00ff00' }, 
        4: { start: '#00fa9a', end: '#00ff7f' }, 
        5: { start: '#ffff00', end: '#ffd700' }, 
      }
    }
  },
  {
    id: 'pineaple3',
    name: 'Pineapple3',
    config: {
      ...BASE_CONFIG,
      // BEHAVIOR: Viscous, jammy.
      soundSensitivity: 1.2,
      speed: 0.25,
      smoothness: 1.1,
      sineSpeed: 3.0, 
      audioTimeStrength: 1.5, 
      typeCounts: [3, 3, 3],
      overlay: {
        visible: true,
        opacity: 1.0,
        sizeX: 105,
        sizeY: 90,
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0,
        offsetY: 0,
        imageSrc: PINEAPPLE_MASK3,
        audioScaleStrength: 0.28,
        audioScaleFrequencyRange: [60, 400],
      },
      palette: {
        // --- MATTER: Berry Mix ---
        0: { start: '#2e0854', end: '#4b0082' }, 
        1: { start: '#dc143c', end: '#ff007f' }, 
        2: { start: '#483d8b', end: '#6a5acd' }, 

        // --- ANTI-MATTER: Toxic Slime ---
        3: { start: '#7fff00', end: '#00ff00' }, 
        4: { start: '#00fa9a', end: '#00ff7f' }, 
        5: { start: '#ffff00', end: '#ffd700' }, 
      }
    }
  },
];