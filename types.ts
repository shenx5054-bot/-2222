
export enum TreeState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}

export interface HandData {
  isOpen: boolean;
  position: { x: number; y: number };
  detected: boolean;
}

export interface InstanceData {
  chaosPos: [number, number, number];
  targetPos: [number, number, number];
  color: string;
  type: 'ball' | 'gift' | 'light';
  mass: number;
}
