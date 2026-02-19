import * as THREE from 'three';
import { SimulationConfig } from './types';

// Helper to lerp hex colors
const lerpColor = (a: string, b: string, t: number): string => {
  const colorA = new THREE.Color(a);
  const colorB = new THREE.Color(b);
  colorA.lerp(colorB, t);
  return '#' + colorA.getHexString();
};

// Generic Deep Lerp function
export const lerpConfig = (start: any, end: any, t: number): any => {
  if (typeof start === 'number' && typeof end === 'number') {
    return start + (end - start) * t;
  }

  if (typeof start === 'string' && typeof end === 'string') {
    // If it looks like a hex color, lerp it
    if (start.startsWith('#') && end.startsWith('#')) {
      return lerpColor(start, end, t);
    }
    // For non-color strings (like image paths), snap to end immediately or at 50%
    return t > 0.5 ? end : start;
  }

  if (typeof start === 'boolean') {
    return t > 0.5 ? end : start;
  }

  if (Array.isArray(start) && Array.isArray(end)) {
    return start.map((val, i) => lerpConfig(val, end[i], t));
  }

  if (typeof start === 'object' && start !== null && typeof end === 'object' && end !== null) {
    const result: any = {};
    const keys = Object.keys(start);
    for (const key of keys) {
      if (key in end) {
        result[key] = lerpConfig(start[key], end[key], t);
      } else {
        result[key] = start[key];
      }
    }
    return result;
  }

  return end;
};
