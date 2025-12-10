import React, { useRef, useMemo } from 'react';
import { InstancedMesh, Object3D, Color, MathUtils } from 'three';
import { useFrame } from '@react-three/fiber';
import { AppMode } from '../types';
import { TREE_HEIGHT, TREE_RADIUS_BASE } from '../constants';

interface LightData {
  position: [number, number, number];
  color: string;
  intensity: number;
}

interface ChristmasLightsProps {
  mode: AppMode;
}

// Generate light positions on the tree
const generateLightPositions = (count: number): LightData[] => {
  const lights: LightData[] = [];
  const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'];
  
  for (let i = 0; i < count; i++) {
    const y = MathUtils.randFloat(2, TREE_HEIGHT - 2);
    const normalizedY = y / TREE_HEIGHT;
    const maxRadius = (1 - normalizedY * 0.7) * TREE_RADIUS_BASE;
    const r = Math.sqrt(Math.random()) * maxRadius;
    const theta = Math.random() * Math.PI * 2;
    
    lights.push({
      position: [r * Math.cos(theta), y - 6, r * Math.sin(theta)],
      color: colors[Math.floor(Math.random() * colors.length)],
      intensity: MathUtils.randFloat(0.8, 1.2),
    });
  }
  
  return lights;
};

export const ChristmasLights: React.FC<ChristmasLightsProps> = ({ mode }) => {
  const lights = useMemo(() => generateLightPositions(120), []); // Increased from 60 to 120
  const meshRef = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const timeOffsets = useMemo(() => 
    lights.map(() => Math.random() * Math.PI * 2), 
    [lights]
  );

  useFrame((state) => {
    if (!meshRef.current || mode !== 'TREE') return;
    
    const time = state.clock.getElapsedTime();
    
    lights.forEach((light, i) => {
      // Pulsing effect - brighter
      const pulse = Math.sin(time * 2 + timeOffsets[i]) * 0.3 + 0.7;
      const scale = 0.18 * pulse; // Slightly larger
      
      dummy.position.set(...light.position);
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      
      // Update color with pulse
      const color = new Color(light.color);
      color.multiplyScalar(0.7 + pulse * 0.3);
      meshRef.current!.setColorAt(i, color);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    meshRef.current.instanceColor!.needsUpdate = true;
  });

  // Initialize colors
  React.useLayoutEffect(() => {
    if (!meshRef.current) return;
    lights.forEach((light, i) => {
      meshRef.current!.setColorAt(i, new Color(light.color));
    });
    meshRef.current.instanceColor!.needsUpdate = true;
  }, [lights]);

  if (mode !== 'TREE') return null;

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, lights.length]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshStandardMaterial
          emissive="#ffffff"
          emissiveIntensity={1}
          toneMapped={false}
        />
      </instancedMesh>
      
      {/* Point lights for actual illumination */}
      {lights.map((light, i) => (
        <pointLight
          key={i}
          position={light.position}
          color={light.color}
          intensity={light.intensity * 3}
          distance={10}
          decay={1.5}
        />
      ))}
    </group>
  );
};

