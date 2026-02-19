import { LiquidColor } from './types';
import * as THREE from 'three';

export const THEMES = {
  [LiquidColor.WATER]: {
    color: new THREE.Color('#00aaff'),
    specular: new THREE.Color('#ffffff'),
    ambient: new THREE.Color('#001133'),
    shininess: 80.0,
    fresnel: 1.5,
    isTransparent: true,
    fresnelPower: 2.0,
  },
  [LiquidColor.MERCURY]: {
    color: new THREE.Color('#e0e0e0'),
    specular: new THREE.Color('#ffffff'),
    ambient: new THREE.Color('#444444'),
    shininess: 120.0,
    fresnel: 3.0,
    isTransparent: false,
    fresnelPower: 3.0,
  },
  [LiquidColor.MAGMA]: {
    color: new THREE.Color('#ff3300'),
    specular: new THREE.Color('#ffff00'),
    ambient: new THREE.Color('#330000'),
    shininess: 30.0,
    fresnel: 0.8,
    isTransparent: false,
    fresnelPower: 1.0,
  },
  [LiquidColor.OIL]: {
    color: new THREE.Color('#111111'),
    specular: new THREE.Color('#cccccc'),
    ambient: new THREE.Color('#000000'),
    shininess: 100.0,
    fresnel: 5.0,
    isTransparent: false,
    fresnelPower: 2.0,
  }
};

export const BOUNDS = 4.0; 
export const MAX_BLOBS = 60;