import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Image } from '@react-three/drei';
import { Vector3, Group, MathUtils, MeshStandardMaterial, Color, Quaternion, Euler } from 'three';
import { PhotoData, AppMode } from '../types';

interface MemoriesProps {
  photos: PhotoData[];
  mode: AppMode;
  focusedId: string | null;
  onPhotoClick: (id: string) => void;
}

const PhotoItem: React.FC<{
  data: PhotoData;
  mode: AppMode;
  isFocused: boolean;
  hasActiveFocus: boolean;
  onClick: () => void;
}> = ({ data, mode, isFocused, hasActiveFocus, onClick }) => {
  const groupRef = useRef<Group>(null);
  const frameMatRef = useRef<MeshStandardMaterial>(null);
  const imageRef = useRef<any>(null);
  const backImageRef = useRef<any>(null);
  
  // Random offset for floating animation
  const randomOffset = useMemo(() => Math.random() * 100, []);

  // Use Quaternion for robust rotation interpolation
  const targetPos = useMemo(() => new Vector3(), []);
  const targetQuat = useMemo(() => new Quaternion(), []);
  const dummyEuler = useMemo(() => new Euler(), []);
  
  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    let targetScale = data.scale;
    let targetOpacity = 1;
    const time = state.clock.getElapsedTime();

    if (mode === 'TREE') {
      targetPos.set(...data.treePosition);
      
      dummyEuler.set(...data.treeRotation);
      targetQuat.setFromEuler(dummyEuler);
      
      targetScale = data.scale;
      targetOpacity = 1;

    } else if (mode === 'GALAXY') {
      targetPos.set(...data.galaxyPosition);
      // Floating in Galaxy
      targetPos.y += Math.sin(time + randomOffset) * 0.005; 
      
      // Calculate Galaxy Rotation with tumble
      // We use the base rotation and add a time-based offset to X axis for tumbling effect
      dummyEuler.set(
          data.galaxyRotation[0] + Math.cos(time * 0.5 + randomOffset) * 0.2,
          data.galaxyRotation[1],
          data.galaxyRotation[2]
      );
      targetQuat.setFromEuler(dummyEuler);

      targetScale = data.scale * 1.5; 
      targetOpacity = 1;
    }

    // FOCUS OVERRIDE
    if (hasActiveFocus) {
      if (isFocused) {
        // Position: Place rigidly in front of the camera, always centered
        const camera = state.camera;
        
        // Use camera's localToWorld to transform a point in camera's local space
        // In camera's local space: 
        // - (0, 0, -distance) is directly in front along view direction
        // - Add small Y offset to account for frame/image vertical offset and center in viewport
        const distanceFromCamera = 4.0;
        const verticalOffset = 2; // Adjust to center photo in viewport
        const localPoint = new Vector3(0, verticalOffset, -distanceFromCamera);
        camera.localToWorld(localPoint);
        targetPos.copy(localPoint);

        // Rotation: Match camera rotation to face screen flatly
        targetQuat.copy(camera.quaternion);
        
        targetScale = 1.8; // Scale to fit nicely at this distance without clipping
        targetOpacity = 1;
      } else {
        // Dim others
        targetOpacity = 0.05; // Make background even dimmer to highlight focus
      }
    }

    // Physics / Interpolation
    // Focus mode needs to be snappy but smooth. Increased speed to 6 for a quicker "pull" effect.
    const speed = (mode === 'FOCUS' || hasActiveFocus) ? 6 : (mode === 'TREE' ? 3 : 2);
    
    groupRef.current.position.lerp(targetPos, delta * speed);
    groupRef.current.quaternion.slerp(targetQuat, delta * speed);

    // Scale Lerp
    const currentScale = groupRef.current.scale.x;
    const nextScale = MathUtils.lerp(currentScale, targetScale, delta * speed);
    groupRef.current.scale.setScalar(nextScale);

    // Opacity Logic
    if (frameMatRef.current) {
        frameMatRef.current.opacity = MathUtils.lerp(frameMatRef.current.opacity, targetOpacity, delta * 5);
    }
    
    const targetColor = (hasActiveFocus && !isFocused) ? 0x222222 : 0xffffff;
    const colorVec = new Color(targetColor);

    // Front Image
    if (imageRef.current && imageRef.current.material) {
        imageRef.current.material.opacity = MathUtils.lerp(imageRef.current.material.opacity, targetOpacity, delta * 5);
        imageRef.current.material.color.lerp(colorVec, delta * 5);
    }
    
    // Back Image (Mirror)
    if (backImageRef.current && backImageRef.current.material) {
        backImageRef.current.material.opacity = MathUtils.lerp(backImageRef.current.material.opacity, targetOpacity, delta * 5);
        backImageRef.current.material.color.lerp(colorVec, delta * 5);
    }
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Frame Container */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.1, 1.4, 0.02]} />
        <meshStandardMaterial 
          ref={frameMatRef}
          color="#f5f5f5" 
          roughness={0.4} 
          metalness={0.1}
          transparent 
        />
      </mesh>
      
      {/* Front */}
      <Image 
        ref={imageRef}
        url={data.url} 
        scale={[1, 1]} 
        position={[0, 0.1, 0.02]} 
        transparent
      />

      {/* Back */}
      <Image 
        ref={backImageRef}
        url={data.url}
        scale={[1, 1]}
        position={[0, 0.1, -0.02]}
        rotation={[0, Math.PI, 0]}
        transparent
      />
    </group>
  );
};

export const Memories: React.FC<MemoriesProps> = ({ photos, mode, focusedId, onPhotoClick }) => {
  return (
    <group>
      {photos.map((photo) => (
        <PhotoItem
          key={photo.id}
          data={photo}
          mode={mode}
          isFocused={focusedId === photo.id}
          hasActiveFocus={focusedId !== null}
          onClick={() => onPhotoClick(photo.id)}
        />
      ))}
    </group>
  );
};