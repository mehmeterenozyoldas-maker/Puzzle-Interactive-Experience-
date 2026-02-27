import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PuzzlePieceData } from '../types';
import { createPieceShape } from '../utils/geometry';

interface Props {
  data: PuzzlePieceData;
  size: number;
  gridSize: number;
  explosionFactor: number; // 0 to 1
  materialProps: {
    color: string;
    roughness: number;
    metalness: number;
  };
  imageTexture: THREE.Texture | null;
}

export const PuzzlePiece: React.FC<Props> = ({
  data,
  size,
  gridSize,
  explosionFactor,
  materialProps,
  imageTexture,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);

  // Force material update when texture changes to ensure video frame updates render
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.needsUpdate = true;
    }
  }, [imageTexture]);
  
  // Create Geometry only when piece data changes
  const geometry = useMemo(() => {
    const shape = createPieceShape(data, size);
    
    // Adjusted bevel settings for a tighter, "machined" fit
    const bevelSize = size * 0.01;
    const extrudeSettings = {
      steps: 1,
      depth: size * 0.05, 
      bevelEnabled: true,
      bevelThickness: size * 0.01,
      bevelSize: bevelSize,
      bevelOffset: -bevelSize, // Grow inwards to prevent overlap
      bevelSegments: 5,
    };
    
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    
    // Center geometry on the piece's local origin (0,0)
    geom.translate(-size / 2, -size / 2, 0);
    
    // ROBUST UV MAPPING: Map based on logical grid position
    const uvAttribute = geom.attributes.uv;
    const totalSize = gridSize * size;
    
    for (let i = 0; i < uvAttribute.count; i++) {
        const vx = uvAttribute.getX(i);
        const vy = uvAttribute.getY(i);
        
        // 1. Calculate Grid Coordinate (0 to totalSize)
        // X goes Left to Right (0 to totalSize)
        // Y goes Bottom to Top (0 to totalSize)
        
        // Grid X: Column index * size + center offset + vertex local X
        const gridX = (data.col * size) + (size / 2) + vx;
        
        // Grid Y:
        // row 0 is TOP of screen.
        // We want UV v=1 at TOP.
        // GridY should be `totalSize` at Top.
        // Coordinate system:
        // Top Edge Y in grid space = totalSize.
        // Bottom Edge Y in grid space = 0.
        // Piece Center Y from Top = row * size + size/2.
        // Piece Center Y from Bottom = totalSize - (row * size + size/2).
        
        const gridY = totalSize - (data.row * size) - (size / 2) + vy;

        // 2. Normalize to 0-1
        const u = gridX / totalSize;
        const v = gridY / totalSize;
        
        uvAttribute.setXY(i, u, v);
    }
    
    return geom;
  }, [data, size, gridSize]);

  // Initial Grid Position (Centered in world)
  const basePos = useMemo(() => {
    const totalWidth = gridSize * size;
    const offsetX = -totalWidth / 2 + size / 2;
    const offsetY = totalWidth / 2 - size / 2; 
    
    return new THREE.Vector3(
      offsetX + data.col * size,
      offsetY + data.y * size,
      0
    );
  }, [gridSize, size, data]);

  // Random drift parameters
  const drift = useMemo(() => ({
    speed: Math.random() * 0.5 + 0.2,
    offset: Math.random() * Math.PI * 2,
    axis: new THREE.Vector3(Math.random()-0.5, Math.random()-0.5, Math.random()-0.5).normalize()
  }), []);

  useFrame((state) => {
    if (!meshRef.current) return;

    if (explosionFactor < 0.001) {
        meshRef.current.position.copy(basePos);
        meshRef.current.rotation.set(0, 0, 0);
        return;
    }

    const dist = basePos.length();
    const explodeDir = basePos.clone().normalize().add(new THREE.Vector3(0, 0, 0.5));
    
    const easedExplosion = Math.pow(explosionFactor, 2); 
    
    const targetPos = basePos.clone().add(
      explodeDir.multiplyScalar(dist * easedExplosion * 2 + (easedExplosion * 5))
    );

    if (explosionFactor > 0.05) {
      const time = state.clock.getElapsedTime();
      const sine = Math.sin(time * drift.speed + drift.offset);
      const floatVec = drift.axis.clone().multiplyScalar(sine * explosionFactor * 0.5);
      targetPos.add(floatVec);
    }

    const targetRot = new THREE.Euler(
        drift.axis.x * explosionFactor * 2,
        drift.axis.y * explosionFactor * 2,
        drift.axis.z * explosionFactor * 2
    );

    meshRef.current.position.lerp(targetPos, 0.1);
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRot.x, 0.1);
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRot.y, 0.1);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, targetRot.z, 0.1);
  });

  return (
    <mesh 
      ref={meshRef} 
      geometry={geometry} 
      castShadow 
      receiveShadow
    >
      <meshPhysicalMaterial 
        ref={materialRef}
        {...materialProps} 
        map={imageTexture}
        polygonOffset
        polygonOffsetFactor={1}
      />
      <lineSegments>
        <edgesGeometry args={[geometry]} />
        <lineBasicMaterial color="#000" transparent opacity={0.15} />
      </lineSegments>
    </mesh>
  );
};