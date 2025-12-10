import { MathUtils, Color, Vector3, Quaternion, Euler } from 'three';
import { v4 as uuidv4 } from 'uuid';
import { PhotoData, DebrisData, FoliageData } from './types';

// Palette
export const COLORS = {
  red: '#E63946',
  green: '#52B788', // Brighter, more vibrant green for foliage
  deepGreen: '#2D6A4F', // Lighter deep green
  gold: '#FFB703',
  blue: '#457B9D',
  white: '#F1FAEE',
  bg: '#050505', 
};

// Config
export const TREE_HEIGHT = 16;
export const TREE_RADIUS_BASE = 7;
export const GALAXY_RADIUS = 35;

// Counts
export const FOLIAGE_COUNT = 2500; // Increased for lushness
export const DEBRIS_COUNT = 600;
export const PHOTO_COUNT = 150;

// Math Helpers

const getTreeVolumePoint = (yOffset: number = -7): { pos: [number, number, number], rot: [number, number, number] } => {
  const y = MathUtils.randFloat(0, TREE_HEIGHT);
  const normalizedY = y / TREE_HEIGHT;
  const maxRadiusAtY = (1 - normalizedY) * TREE_RADIUS_BASE;
  
  const r = Math.sqrt(MathUtils.randFloat(0, 1)) * maxRadiusAtY;
  const theta = MathUtils.randFloat(0, Math.PI * 2);

  const x = r * Math.cos(theta);
  const z = r * Math.sin(theta);

  // Random rotation for generic objects
  const rotX = MathUtils.randFloat(-0.2, 0.2);
  const rotY = MathUtils.randFloat(0, Math.PI * 2);
  const rotZ = MathUtils.randFloat(-0.2, 0.2);

  return { 
    pos: [x, y + yOffset, z], 
    rot: [rotX, rotY, rotZ] 
  };
};

const getSphereVolumePoint = (radius: number): { pos: [number, number, number], rot: [number, number, number] } => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;

  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);

  const rotX = MathUtils.randFloat(0, Math.PI * 2);
  const rotY = MathUtils.randFloat(0, Math.PI * 2);
  const rotZ = MathUtils.randFloat(0, Math.PI * 2);

  return {
    pos: [x, y, z],
    rot: [rotX, rotY, rotZ]
  };
};

// --- Generators ---

export const generatePhotoData = (): PhotoData[] => {
  const data: PhotoData[] = [];
  for (let i = 0; i < PHOTO_COUNT; i++) {
    const tree = getTreeVolumePoint(-6);
    // Push photos to outer shell of tree roughly
    const dist = Math.sqrt(tree.pos[0]**2 + tree.pos[2]**2);
    const maxR = (1 - (tree.pos[1] + 6)/TREE_HEIGHT) * TREE_RADIUS_BASE;
    
    // Nudge outwards to be visible
    if (dist < maxR * 0.5) {
       const scale = (maxR * 0.8) / dist;
       tree.pos[0] *= scale;
       tree.pos[2] *= scale;
    }

    const galaxy = getSphereVolumePoint(GALAXY_RADIUS);

    data.push({
      id: uuidv4(),
      url: `https://picsum.photos/seed/${i + 500}/400/500`, // Taller aspect ratio
      treePosition: tree.pos,
      treeRotation: tree.rot,
      galaxyPosition: galaxy.pos,
      galaxyRotation: galaxy.rot,
      scale: MathUtils.randFloat(1.0, 1.4),
      aspectRatio: 0.8,
    });
  }
  return data;
};

export const generateDebrisData = (): DebrisData[] => {
  const data: DebrisData[] = [];
  const debrisColors = [COLORS.red, COLORS.gold, COLORS.blue, COLORS.white];
  
  for (let i = 0; i < DEBRIS_COUNT; i++) {
    const tree = getTreeVolumePoint(-6);
    const galaxy = getSphereVolumePoint(GALAXY_RADIUS * 1.2); 
    
    data.push({
      id: uuidv4(),
      treePosition: tree.pos,
      treeRotation: tree.rot,
      galaxyPosition: galaxy.pos,
      galaxyRotation: galaxy.rot,
      scale: MathUtils.randFloat(0.2, 0.5),
      color: debrisColors[Math.floor(Math.random() * debrisColors.length)],
      shape: Math.random() > 0.5 ? 'box' : 'tetra',
    });
  }
  return data;
};

export const generateFoliageData = (): FoliageData[] => {
  const data: FoliageData[] = [];
  const tempVec = new Vector3();
  const tempQuat = new Quaternion();
  const up = new Vector3(0, 1, 0);
  const dummyEuler = new Euler();

  for (let i = 0; i < FOLIAGE_COUNT; i++) {
    const tree = getTreeVolumePoint(-6);
    const galaxy = getSphereVolumePoint(GALAXY_RADIUS * 0.9);
    
    // --- Tree Rotation Logic (Pine Needles) ---
    // Calculate vector from center (0, y, 0) to position (x, y, z)
    tempVec.set(tree.pos[0], 0, tree.pos[2]).normalize(); // Direction outwards
    
    // Tilt downwards: Pine branches hang down.
    // We want the "up" of the cone (Y axis) to point roughly Out + Down.
    // Base quaternion looking outwards
    tempQuat.setFromUnitVectors(up, tempVec);
    
    // Add downward tilt: Pine needles hang down naturally in all directions
    // Random Y rotation (0 to 2π) so needles point in ALL directions around the tree
    const angleY = MathUtils.randFloat(0, Math.PI * 2);
    
    // Tilt down angle - make needles hang down naturally
    // Lower branches hang more, upper branches are more horizontal
    const normalizedY = (tree.pos[1] + 6) / TREE_HEIGHT;
    // Base angle: upper parts (0) = 1.0 (slightly down), lower parts (1) = 1.8 (more down)
    // Cone points upward by default, so we rotate around X to make it point down
    const baseAngle = MathUtils.lerp(1.0, 1.8, normalizedY);
    // Add randomness for natural variation
    const angleX = MathUtils.randFloat(baseAngle, baseAngle + 0.5);
    
    // Random Z rotation for additional variation
    const angleZ = MathUtils.randFloat(-0.3, 0.3); 

    const treeRot: [number, number, number] = [angleX, angleY, angleZ];

    data.push({
      id: uuidv4(),
      treePosition: tree.pos,
      treeRotation: treeRot,
      galaxyPosition: galaxy.pos,
      galaxyRotation: galaxy.rot,
      scale: MathUtils.randFloat(0.5, 1.2),
    });
  }
  return data;
};