import React, { useRef, useMemo, useLayoutEffect } from 'react';
import { InstancedMesh, Object3D, Color, MathUtils } from 'three';
import { useFrame } from '@react-three/fiber';
import { DebrisData, AppMode } from '../types';

interface DebrisProps {
  data: DebrisData[];
  mode: AppMode;
}

export const Debris: React.FC<DebrisProps> = ({ data, mode }) => {
  const meshRef = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  
  // Store current state for interpolation
  // We use a Float32Array to store current positions/rotations for performance if needed,
  // but for 600 items, direct calculation in useFrame is fine in R3F.
  // To simulate "physics explosion", we will use a simple lerp with variable speeds.
  
  // Random speeds for each particle to make explosion look organic
  const speeds = useMemo(() => data.map(() => MathUtils.randFloat(2, 4)), [data]);
  
  // We need to keep track of current progress (0 to 1) for transition
  const progressRef = useRef(0);

  useLayoutEffect(() => {
    if (!meshRef.current) return;
    
    // Initialize Colors
    data.forEach((d, i) => {
      meshRef.current!.setColorAt(i, new Color(d.color));
    });
    meshRef.current.instanceColor!.needsUpdate = true;
  }, [data]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Target Progress: 0 for Tree, 1 for Galaxy
    const targetProgress = mode === 'TREE' ? 0 : 1;
    
    // Smooth global progress
    // Using a spring-like ease: lerp with delta
    const step = delta * 2.5; 
    progressRef.current = MathUtils.lerp(progressRef.current, targetProgress, step);

    const t = progressRef.current;
    const time = state.clock.getElapsedTime();

    data.forEach((d, i) => {
      // Interpolate Position
      const x = MathUtils.lerp(d.treePosition[0], d.galaxyPosition[0], t);
      const y = MathUtils.lerp(d.treePosition[1], d.galaxyPosition[1], t);
      const z = MathUtils.lerp(d.treePosition[2], d.galaxyPosition[2], t);

      // Add "Floating" effect when in Galaxy mode (t close to 1)
      // Floating uses Sine waves based on time + random offset
      const floatStrength = t * 0.5; // Only float when exploded
      const floatY = Math.sin(time + i) * floatStrength;
      const floatRot = time * 0.2 * floatStrength;

      dummy.position.set(x, y + floatY, z);

      // Interpolate Rotation
      // Simple lerp for Euler angles is sufficient here
      dummy.rotation.set(
        MathUtils.lerp(d.treeRotation[0], d.galaxyRotation[0] + floatRot, t),
        MathUtils.lerp(d.treeRotation[1], d.galaxyRotation[1] + floatRot, t),
        MathUtils.lerp(d.treeRotation[2], d.galaxyRotation[2], t)
      );

      // Interpolate Scale
      // Debris might get slightly smaller in space to look like dust
      const s = MathUtils.lerp(d.scale, d.scale * 0.8, t);
      dummy.scale.set(s, s, s);

      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, data.length]} frustumCulled={false}>
      <dodecahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial 
        toneMapped={false}
        emissive="white"
        emissiveIntensity={0.5}
        color="white"
        roughness={0.4}
        metalness={0.6}
      />
    </instancedMesh>
  );
};