import React, { useRef, useMemo } from 'react';
import { InstancedMesh, Object3D, MathUtils, Shape, ExtrudeGeometry } from 'three';
import { useFrame } from '@react-three/fiber';
import { AppMode } from '../types';

interface SnowProps {
  mode: AppMode;
}

const SNOW_COUNT = 500; // Increased from 200 to 500 for more snowflakes

// Create snowflake shape geometry
const createSnowflakeShape = () => {
  const shape = new Shape();
  const size = 0.5;
  
  // Create a 6-pointed star shape (snowflake)
  shape.moveTo(0, size);
  
  // Outer points (6 arms)
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const x1 = Math.sin(angle) * size;
    const y1 = Math.cos(angle) * size;
    shape.lineTo(x1, y1);
    
    // Inner point for star effect
    const innerAngle = angle + Math.PI / 6;
    const innerSize = size * 0.4;
    const x2 = Math.sin(innerAngle) * innerSize;
    const y2 = Math.cos(innerAngle) * innerSize;
    shape.lineTo(x2, y2);
    
    // Back to next outer point
    const nextAngle = (i + 1) * Math.PI / 3;
    const x3 = Math.sin(nextAngle) * size;
    const y3 = Math.cos(nextAngle) * size;
    shape.lineTo(x3, y3);
  }
  
  shape.closePath();
  return shape;
};

export const Snow: React.FC<SnowProps> = ({ mode }) => {
  const meshRef = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const snowflakeGeometry = useMemo(() => {
    const shape = createSnowflakeShape();
    return new ExtrudeGeometry(shape, {
      depth: 0.01,
      bevelEnabled: false,
    });
  }, []);
  
  const positions = useMemo(() => {
    return Array.from({ length: SNOW_COUNT }, () => ({
      x: MathUtils.randFloat(-40, 40), // Wider range
      y: MathUtils.randFloat(-10, 50), // Higher starting point
      z: MathUtils.randFloat(-40, 40), // Wider range
      speed: MathUtils.randFloat(0.3, 1.2),
      rotationSpeed: MathUtils.randFloat(0.5, 2.5),
      size: MathUtils.randFloat(0.06, 0.25), // Slightly larger range
    }));
  }, []);

  useFrame((state) => {
    if (!meshRef.current || mode !== 'TREE') return;
    
    const time = state.clock.getElapsedTime();
    
    positions.forEach((snow, i) => {
      // Falling animation
      snow.y -= snow.speed * 0.02;
      
      // Reset if fallen too low
      if (snow.y < -15) {
        snow.y = 55; // Higher reset point
        snow.x = MathUtils.randFloat(-40, 40);
        snow.z = MathUtils.randFloat(-40, 40);
      }
      
      // Horizontal drift
      snow.x += Math.sin(time * 0.5 + i) * 0.01;
      
      // Rotation - snowflake spins around all axes for natural fall
      const rotationY = time * snow.rotationSpeed;
      const rotationX = Math.sin(time * 0.3 + i) * 0.2;
      const rotationZ = Math.cos(time * 0.4 + i) * 0.2;
      
      dummy.position.set(snow.x, snow.y, snow.z);
      // Snowflake rotates in 3D space while falling
      dummy.rotation.set(rotationX, rotationY, rotationZ);
      dummy.scale.setScalar(snow.size);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (mode !== 'TREE') return null;

  return (
    <instancedMesh ref={meshRef} geometry={snowflakeGeometry} args={[undefined, undefined, SNOW_COUNT]}>
      <meshStandardMaterial
        color="#ffffff"
        emissive="#ffffff"
        emissiveIntensity={0.5}
        roughness={0.1}
        metalness={0.1}
        transparent
        opacity={0.85}
        side={2} // DoubleSide
      />
    </instancedMesh>
  );
};

