import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import { AppMode, PhotoData, DebrisData, FoliageData } from '../types';
import { Foliage } from './Foliage';
import { Memories } from './Memories';
import { Debris } from './Debris';
import { Effects } from './Effects';
import { Trunk } from './Trunk';
import { ChristmasLights } from './ChristmasLights';
import { Snow } from './Snow';
import { GestureControl } from './GestureControl';
import { COLORS } from '../constants';
import * as THREE from 'three';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

interface SceneProps {
  mode: AppMode;
  photos: PhotoData[];
  debris: DebrisData[];
  foliage: FoliageData[];
  focusedId: string | null;
  setFocusedId: (id: string | null) => void;
  setMode: (mode: AppMode) => void;
  videoRef: React.RefObject<HTMLVideoElement>;
  gestureEnabled: boolean;
}

const CameraController: React.FC<{ mode: AppMode; focusedId: string | null }> = ({ mode, focusedId }) => {
  return null;
};

export const Scene: React.FC<SceneProps> = ({ mode, photos, debris, foliage, focusedId, setFocusedId, setMode, videoRef, gestureEnabled }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  
  const handlePhotoClick = (id: string) => {
    if (mode === 'TREE') {
        setMode('GALAXY');
        return;
    }
    
    if (focusedId === id) {
      setFocusedId(null);
    } else {
      setFocusedId(id);
      setMode('FOCUS');
    }
  };

  const handleBackgroundClick = () => {
    if (mode === 'FOCUS') {
      setFocusedId(null);
      setMode('GALAXY');
    }
  };

  return (
    <Canvas
      shadows
      camera={{ position: [0, 0, 35], fov: 45 }}
      // Increased exposure for brighter look
      gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 2.2 }}
      dpr={[1, 2]}
      onPointerMissed={handleBackgroundClick}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <color attach="background" args={[COLORS.bg]} />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* Lighter fog to avoid crushing blacks too much */}
      <fog attach="fog" args={[COLORS.bg, 15, 80]} />

      {/* Lighting Setup */}
      
      {/* Ambient Light to ensure minimum visibility - brighter */}
      <ambientLight intensity={0.8} color="#ffffff" />

      {/* Hemisphere Light: Critical for lighting backsides. Sky color vs Ground color. */}
      <hemisphereLight args={["#87CEEB", COLORS.deepGreen, 2.0]} />
      
      {/* Core Warm Light - brighter */}
      <pointLight position={[0, 0, 0]} intensity={5} distance={30} decay={1.5} color={COLORS.gold} />
      
      {/* Front/Top Light for definition - brighter */}
      <spotLight 
        position={[20, 30, 20]} 
        angle={0.6} 
        penumbra={0.5} 
        intensity={4} 
        color="#ffffff" 
        castShadow 
      />
      
      {/* Back/Rim Light to separate from background */}
      <spotLight 
        position={[-20, -10, -20]} 
        intensity={3} 
        color={COLORS.blue} 
      />

      {/* Decorative colored lights around the tree */}
      <pointLight position={[5, 8, 5]} intensity={2.5} distance={15} decay={2} color={COLORS.red} />
      <pointLight position={[-5, 10, 5]} intensity={2.5} distance={15} decay={2} color={COLORS.green} />
      <pointLight position={[5, 12, -5]} intensity={2.5} distance={15} decay={2} color={COLORS.blue} />
      <pointLight position={[-5, 6, -5]} intensity={2.5} distance={15} decay={2} color={COLORS.gold} />

      {/* Trunk - only visible in TREE mode */}
      {mode === 'TREE' && <Trunk mode={mode} />}

      <group position={[0, -2, 0]}>
        <Debris data={debris} mode={mode} />
        <Foliage mode={mode} data={foliage} />
        <Memories 
            photos={photos} 
            mode={mode} 
            focusedId={focusedId}
            onPhotoClick={handlePhotoClick}
        />
      </group>

      {/* Christmas Lights - only in TREE mode */}
      <ChristmasLights mode={mode} />

      {/* Snow Effect - only in TREE mode */}
      <Snow mode={mode} />

      <Effects mode={mode} />

      <GestureControl 
        controlsRef={controlsRef} 
        videoRef={videoRef} 
        enabled={gestureEnabled} 
      />

      <OrbitControls 
        ref={controlsRef}
        enablePan={false}
        enableZoom={mode === 'GALAXY'}
        autoRotate={mode === 'GALAXY' && !focusedId}
        autoRotateSpeed={0.5}
        maxDistance={60}
        minDistance={2}
        enableDamping
        dampingFactor={0.05}
        // Allow full vertical rotation in GALAXY mode, restrict in TREE mode
        minPolarAngle={0}
        maxPolarAngle={mode === 'GALAXY' ? Math.PI : Math.PI / 2 + 0.1}
      />
      
      <CameraController mode={mode} focusedId={focusedId} />
    </Canvas>
  );
};