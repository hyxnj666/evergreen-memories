import React, { useLayoutEffect, useRef, useMemo } from 'react';
import { InstancedMesh, Object3D, Color, MathUtils } from 'three';
import { useFrame } from '@react-three/fiber';
import { COLORS } from '../constants';
import { AppMode, FoliageData } from '../types';

interface FoliageProps {
  mode: AppMode;
  data: FoliageData[];
}

export const Foliage: React.FC<FoliageProps> = ({ mode, data }) => {
  const meshRef = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const progressRef = useRef(0);

  useLayoutEffect(() => {
    if (!meshRef.current) return;
    
    const color1 = new Color('#2D5016'); // Dark forest green
    const color2 = new Color('#4A7C59'); // Medium green
    const color3 = new Color('#6B9E78'); // Lighter green
    const tempColor = new Color();

    data.forEach((d, i) => {
      // Create natural variation of greens
      const rand = Math.random();
      if (rand < 0.33) {
        tempColor.copy(color1);
      } else if (rand < 0.66) {
        tempColor.copy(color2);
      } else {
        tempColor.copy(color3);
      }
      // Add slight random variation
      tempColor.offsetHSL(0, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.05);
      meshRef.current!.setColorAt(i, tempColor);
    });
    meshRef.current.instanceColor!.needsUpdate = true;
  }, [data]);

  useFrame((state, delta) => {
    if (!meshRef.current || mode === 'GALAXY' || mode === 'FOCUS') return;

    const time = state.clock.getElapsedTime();

    data.forEach((d, i) => {
      // Position - only for TREE mode
      dummy.position.set(...d.treePosition);
      
      // Subtle swaying animation
      const swayX = Math.sin(time * 0.3 + i * 0.1) * 0.1;
      const swayZ = Math.cos(time * 0.25 + i * 0.1) * 0.1;
      dummy.position.x += swayX;
      dummy.position.z += swayZ;

      // Rotation - ensure proper order for natural hanging down in all directions
      // First rotate around Y axis (horizontal rotation) to point in all directions
      // Then rotate around X axis to tilt down
      // Finally add Z rotation for variation
      const [angleX, angleY, angleZ] = d.treeRotation;
      
      // Apply rotations in correct order: Y first (direction), then X (tilt), then Z (variation)
      dummy.rotation.set(0, 0, 0); // Reset
      dummy.rotateY(angleY); // Rotate around Y first to point in all directions
      dummy.rotateX(angleX); // Then tilt down around X
      dummy.rotateZ(angleZ); // Finally add Z variation
      
      // Add subtle swaying rotation for natural movement
      dummy.rotation.z += Math.sin(time * 0.4 + i) * 0.03;
      dummy.rotation.y += Math.sin(time * 0.3 + i * 0.5) * 0.02;
      
      dummy.scale.set(d.scale, d.scale, d.scale);
      
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Hide foliage in GALAXY and FOCUS modes
  if (mode === 'GALAXY' || mode === 'FOCUS') return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, data.length]} frustumCulled={false}>
      {/* Triangle-shaped needles for more natural look */}
      <coneGeometry args={[0.08, 1.5, 3]} />
      <meshStandardMaterial 
        color="#4A7C59"
        roughness={0.8}
        metalness={0.0}
        emissive="#2D5016"
        emissiveIntensity={0.08}
        flatShading={false}
        vertexColors={false}
        // Enable instance color
      />
    </instancedMesh>
  );
};