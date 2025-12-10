import React, { useState, useMemo, useRef } from 'react';
import { AppMode, PhotoData, DebrisData, FoliageData } from './types';
import { generatePhotoData, generateDebrisData, generateFoliageData } from './constants';
import { Scene } from './components/Scene';
import { WebcamUI } from './components/WebcamUI';

export default function App() {
  const [mode, setMode] = useState<AppMode>('TREE');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [gestureEnabled, setGestureEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Generate heavy data once
  const photos = useMemo<PhotoData[]>(() => generatePhotoData(), []);
  const debris = useMemo<DebrisData[]>(() => generateDebrisData(), []);
  const foliage = useMemo<FoliageData[]>(() => generateFoliageData(), []);

  const startExperience = () => {
    setMode('GALAXY');
  };

  const resetExperience = () => {
    setFocusedId(null);
    setMode('TREE');
  };

  return (
    <div className="relative w-full h-full bg-black select-none">
      
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <Scene 
          mode={mode} 
          photos={photos} 
          debris={debris}
          foliage={foliage}
          focusedId={focusedId} 
          setFocusedId={setFocusedId}
          setMode={setMode}
          videoRef={videoRef}
          gestureEnabled={gestureEnabled}
        />
      </div>

      {/* Webcam UI */}
      <WebcamUI 
        ref={videoRef} 
        enabled={gestureEnabled} 
        onToggle={() => setGestureEnabled(!gestureEnabled)} 
      />

      {/* UI Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-8">
        
        {/* Header */}
        <header className="pointer-events-auto transition-opacity duration-1000" style={{ opacity: mode === 'FOCUS' ? 0 : 1 }}>
          <h1 className="text-4xl md:text-5xl font-serif italic text-transparent bg-clip-text bg-gradient-to-br from-yellow-100 to-yellow-600 drop-shadow-md">
            Evergreen
          </h1>
        </header>

        {/* Action Button - Centered */}
        <div className="flex justify-center items-end pb-12 pointer-events-auto">
          {mode === 'TREE' && (
            <button 
              onClick={startExperience}
              className="group px-10 py-4 bg-white/5 backdrop-blur-md border border-white/20 text-white font-serif text-xl rounded-full transition-all duration-700 hover:bg-white/10 hover:scale-110 hover:shadow-[0_0_50px_rgba(255,255,255,0.3)]"
            >
              Unwrap Memories
            </button>
          )}

          {mode === 'FOCUS' && (
            <button 
              onClick={() => {
                setFocusedId(null);
                setMode('GALAXY');
              }}
              className="px-6 py-2 bg-black/50 backdrop-blur border border-white/30 text-white/80 hover:text-white rounded-full transition-all"
            >
              Return to Galaxy
            </button>
          )}
        </div>

        {/* Footer / Controls */}
        <div className="absolute top-8 right-8 pointer-events-auto flex flex-col items-end gap-4">
             <button 
               onClick={() => setGestureEnabled(!gestureEnabled)}
               className={`text-xs tracking-[0.2em] uppercase transition-colors px-4 py-2 border rounded-full ${gestureEnabled ? 'bg-white text-black border-white' : 'text-white/50 border-white/30 hover:text-white hover:border-white'}`}
             >
               {gestureEnabled ? 'Disable Gestures' : 'Enable Gestures'}
             </button>

             {mode !== 'TREE' && (
                 <button 
                   onClick={resetExperience}
                   className="text-white/30 hover:text-white text-xs tracking-[0.2em] uppercase transition-colors px-4 py-2"
                 >
                   Reset
                 </button>
             )}
        </div>
      </div>
    </div>
  );
}
