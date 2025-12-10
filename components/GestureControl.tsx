import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

interface GestureControlProps {
  controlsRef: React.RefObject<OrbitControlsImpl>;
  videoRef: React.RefObject<HTMLVideoElement>;
  enabled: boolean;
}

export const GestureControl: React.FC<GestureControlProps> = ({ controlsRef, videoRef, enabled }) => {
  const [handLandmarker, setHandLandmarker] = useState<HandLandmarker | null>(null);
  const lastHandPos = useRef<{ x: number; y: number } | null>(null);
  const lastTwoHandDist = useRef<number | null>(null);

  // Initialize MediaPipe HandLandmarker
  useEffect(() => {
    const initLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 2
      });
      setHandLandmarker(landmarker);
    };
    initLandmarker();
  }, []);

  const lastVideoTime = useRef<number>(-1);
  const lastProcessTime = useRef<number>(0);
  const rotationVelocity = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isInteracting = useRef(false);

  // Processing Loop
  useFrame(({ clock }) => {
    if (!enabled || !handLandmarker || !videoRef.current || videoRef.current.readyState !== 4) return;

    // 1. Physics / Inertia Loop (Runs every frame for smoothness)
    const controls = controlsRef.current;
    if (controls && !isInteracting.current) {
      // Apply momentum when not interacting
      const damping = 0.95; // Friction
      if (Math.abs(rotationVelocity.current.x) > 0.0001 || Math.abs(rotationVelocity.current.y) > 0.0001) {
        const currentAzimuth = controls.getAzimuthalAngle();
        const currentPolar = controls.getPolarAngle();
        
        controls.setAzimuthalAngle(currentAzimuth + rotationVelocity.current.x);
        controls.setPolarAngle(currentPolar + rotationVelocity.current.y);
        controls.update();
        
        rotationVelocity.current.x *= damping;
        rotationVelocity.current.y *= damping;
      }
    }

    // 2. Detection Loop (Throttled)
    const now = clock.getElapsedTime() * 1000; // ms
    if (now - lastProcessTime.current < 66) return;

    const videoTime = videoRef.current.currentTime;
    if (lastVideoTime.current !== videoTime) {
      lastVideoTime.current = videoTime;
      lastProcessTime.current = now;
      
      const startTimeMs = performance.now();
      const results = handLandmarker.detectForVideo(videoRef.current, startTimeMs);

      if (results.landmarks) {
        if (!controls) return;

      // --- 1. Two Hands Detected: Zoom ---
      if (results.landmarks.length === 2) {
        isInteracting.current = true;
        // Stop rotation momentum when zooming
        rotationVelocity.current = { x: 0, y: 0 };
        
        const hand1 = results.landmarks[0][8];
        const hand2 = results.landmarks[1][8];
        
        const dist = Math.sqrt(
          Math.pow(hand1.x - hand2.x, 2) + 
          Math.pow(hand1.y - hand2.y, 2)
        );

        if (lastTwoHandDist.current !== null) {
          const delta = dist - lastTwoHandDist.current;
          const zoomSpeed = 3.0;
          if (Math.abs(delta) > 0.002) {
             if (delta > 0) {
               controls.dollyIn(1 + delta * zoomSpeed);
             } else {
               controls.dollyOut(1 + Math.abs(delta) * zoomSpeed);
             }
             controls.update();
          }
        }
        lastTwoHandDist.current = dist;
        lastHandPos.current = null;
      } 
      // --- 2. One Hand Detected: Rotation ---
      else if (results.landmarks.length === 1) {
        const landmarks = results.landmarks[0];
        const indexTip = landmarks[8];
        
        // Rotation (Mouse simulation)
        isInteracting.current = true;
        
        const x = indexTip.x;
        const y = indexTip.y;

        if (lastHandPos.current) {
          const dx = x - lastHandPos.current.x;
          const dy = y - lastHandPos.current.y;
          
          const rotateSpeed = 6.0;
          
          const velocityX = dx * rotateSpeed;
          const velocityY = dy * rotateSpeed * -1; 
          
          rotationVelocity.current = { x: velocityX, y: velocityY };

          const currentAzimuth = controls.getAzimuthalAngle();
          const currentPolar = controls.getPolarAngle();
          
          controls.setAzimuthalAngle(currentAzimuth + velocityX);
          controls.setPolarAngle(currentPolar + velocityY);
          
          controls.update();
        }
        
        lastHandPos.current = { x, y };
        lastTwoHandDist.current = null;
      } else {
        // No hands detected - Release interaction to allow momentum
        isInteracting.current = false;
        
        lastHandPos.current = null;
        lastTwoHandDist.current = null;
      }
    }
    }
  });

  return null; // Render nothing in 3D scene
};
