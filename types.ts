export interface TreeConfig {
  particleCount: number;
  treeHeight: number;
  baseRadius: number;
  spiralTurns: number;
  colorInner: string;
  colorOuter: string;
  particleSize: number;
  rotationSpeed: number;
  randomness: number;
  blinkSpeed: number;
}

export interface EffectConfig {
  bloomIntensity: number;
  bloomThreshold: number;
  bloomRadius: number;
}

export const DEFAULT_CONFIG: TreeConfig = {
  particleCount: 3500,
  treeHeight: 12,
  baseRadius: 4.5,
  spiralTurns: 8,
  colorInner: '#ffaa00', // Gold/Amber
  colorOuter: '#bf00ff', // Royal Purple/Magenta mix for luxury contrast
  particleSize: 0.15,
  rotationSpeed: 0.2,
  randomness: 0.3,
  blinkSpeed: 1.5,
};

export const DEFAULT_EFFECTS: EffectConfig = {
  bloomIntensity: 1.5,
  bloomThreshold: 0.4,
  bloomRadius: 0.7,
};