import React, { useRef } from 'react';
import { Mesh } from 'three';
import { useFrame } from '@react-three/fiber';
import { COLORS } from '../constants';
import { AppMode } from '../types';

interface TrunkProps {
  mode: AppMode;
}

export const Trunk: React.FC<TrunkProps> = ({ mode }) => {
  const trunkRef = useRef<Mesh>(null);

  // Subtle swaying animation
  useFrame((state) => {
    if (trunkRef.current && mode === 'TREE') {
      const time = state.clock.getElapsedTime();
      trunkRef.current.rotation.z = Math.sin(time * 0.3) * 0.02;
    }
  });

  return (
    <mesh ref={trunkRef} position={[0, -7.5, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.8, 1.0, 7.5, 8]} />
      <meshStandardMaterial 
        color="#4A2C1A" 
        roughness={0.9}
        metalness={0.1}
      />
    </mesh>
  );
};

