import React, { useMemo, useEffect, useState } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, Stage, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { PuzzleConfig, PuzzlePieceData } from '../types';
import { PuzzlePiece } from './PuzzlePiece';
import { TextureMode } from '../App';

interface Props {
  pieces: PuzzlePieceData[];
  config: PuzzleConfig;
  explosion: number;
  textureMode: TextureMode;
}

const Scene: React.FC<Props> = ({ pieces, config, explosion, textureMode }) => {
  // 1. Static Texture Loading
  const staticTexture = useLoader(THREE.TextureLoader, `https://picsum.photos/seed/${config.seed}/1024/1024`);
  
  if (staticTexture) {
      staticTexture.wrapS = THREE.ClampToEdgeWrapping;
      staticTexture.wrapT = THREE.ClampToEdgeWrapping;
      staticTexture.colorSpace = THREE.SRGBColorSpace;
      staticTexture.minFilter = THREE.LinearFilter;
      staticTexture.magFilter = THREE.LinearFilter;
  }

  // 2. Camera / Video Texture Handling
  const [videoTexture, setVideoTexture] = useState<THREE.VideoTexture | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let video: HTMLVideoElement | null = null;

    if (textureMode === 'camera') {
      const startCamera = async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
              facingMode: 'user',
              width: { ideal: 1024 }, 
              height: { ideal: 1024 } 
            } 
          });

          video = document.createElement('video');
          video.srcObject = stream;
          video.playsInline = true;
          video.autoplay = true;
          video.muted = true;
          await video.play();

          const texture = new THREE.VideoTexture(video);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.generateMipmaps = false; 
          texture.wrapS = THREE.ClampToEdgeWrapping;
          texture.wrapT = THREE.ClampToEdgeWrapping;
          
          setVideoTexture(texture);
        } catch (err) {
          console.error("Failed to access camera:", err);
        }
      };

      startCamera();
    } else {
      setVideoTexture(null);
    }

    // Cleanup function
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (video) {
        video.pause();
        video.srcObject = null;
        video.remove();
      }
    };
  }, [textureMode]);

  // 3. Determine Active Texture
  const activeTexture = useMemo(() => {
    if (textureMode === 'image') return staticTexture;
    if (textureMode === 'camera') return videoTexture;
    return null;
  }, [textureMode, staticTexture, videoTexture]);

  return (
    <>
      <group>
        {pieces.map((piece) => (
          <PuzzlePiece
            key={piece.id}
            data={piece}
            size={config.pieceSize}
            gridSize={config.gridSize}
            explosionFactor={explosion}
            materialProps={{
              // Use white if a texture is active so the texture colors show true, otherwise use config color
              color: activeTexture ? '#ffffff' : config.color,
              roughness: config.roughness,
              metalness: config.metalness,
            }}
            imageTexture={activeTexture}
          />
        ))}
      </group>
      
      <ContactShadows 
        opacity={0.5} 
        scale={20} 
        blur={2} 
        far={10} 
        resolution={256} 
        color="#000000" 
        position={[0, -config.gridSize * config.pieceSize * 0.6, 0]}
      />
    </>
  );
};

export const Experience: React.FC<Props> = (props) => {
  return (
    <Canvas shadows camera={{ position: [0, 0, 15], fov: 45 }}>
      <color attach="background" args={['#1a1a1a']} />
      
      {/* Soft Studio Lighting */}
      <ambientLight intensity={0.5} />
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
      <pointLight position={[-10, -10, -10]} intensity={0.5} />
      
      {/* Environment for reflections */}
      <Environment preset="city" />

      <Scene {...props} />
      
      <OrbitControls 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 1.5}
        enableDamping
        dampingFactor={0.05}
      />
    </Canvas>
  );
};