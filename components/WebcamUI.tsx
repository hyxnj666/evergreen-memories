import React, { useEffect, forwardRef } from 'react';

interface WebcamUIProps {
  enabled: boolean;
  onToggle: () => void;
}

export const WebcamUI = forwardRef<HTMLVideoElement, WebcamUIProps>(({ enabled, onToggle }, ref) => {
  useEffect(() => {
    const startWebcam = async () => {
      if (enabled && ref && 'current' in ref && ref.current) {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({
              video: { width: 320, height: 240 }
            });
            ref.current.srcObject = stream;
            ref.current.play();
          } catch (err) {
            console.error("Error accessing webcam:", err);
          }
        }
      }
    };
    startWebcam();
  }, [enabled, ref]);

  if (!enabled) return null;

  return (
    <div className="fixed bottom-8 left-8 z-50 pointer-events-auto">
      <div className="relative rounded-lg overflow-hidden border border-white/20 shadow-lg bg-black/50 backdrop-blur-sm">
        <video 
          ref={ref} 
          className="w-48 h-36 object-cover transform -scale-x-100" // Mirror effect
          playsInline 
          muted 
        />
        <div className="absolute bottom-2 right-2 text-[10px] text-white/50 font-mono">
          GESTURE CONTROL
        </div>
      </div>
    </div>
  );
});


