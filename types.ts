import { Vector3, Euler } from 'three';

export type AppMode = 'TREE' | 'GALAXY' | 'FOCUS';

export interface BaseObjectData {
  id: string;
  treePosition: [number, number, number];
  treeRotation: [number, number, number];
  galaxyPosition: [number, number, number];
  galaxyRotation: [number, number, number];
  scale: number;
}

export interface PhotoData extends BaseObjectData {
  url: string;
  aspectRatio: number;
}

export interface DebrisData extends BaseObjectData {
  color: string;
  shape: 'box' | 'tetra';
}

export interface FoliageData extends BaseObjectData {
  // Foliage specific if needed
}

export interface UIState {
  mode: AppMode;
  focusedId: string | null;
  setMode: (mode: AppMode) => void;
  setFocusedId: (id: string | null) => void;
}