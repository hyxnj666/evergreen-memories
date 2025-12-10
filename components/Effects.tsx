import React from 'react';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { AppMode } from '../types';

interface EffectsProps {
  mode: AppMode;
}

export const Effects: React.FC<EffectsProps> = ({ mode }) => {
  return (
    <EffectComposer enableNormalPass={false}>
      {/* Enhanced Bloom for brighter, more vibrant look */}
      <Bloom 
        luminanceThreshold={0.7} 
        mipmapBlur 
        intensity={2.5} 
        radius={0.8}
      />
      <Noise opacity={0.03} />
      <Vignette eskil={false} offset={0.1} darkness={0.3} />
    </EffectComposer>
  );
};