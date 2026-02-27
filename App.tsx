import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { Experience } from './components/Experience';
import { UI } from './components/UI';
import { generatePuzzleData } from './utils/geometry';
import { PuzzleConfig, PuzzlePieceData } from './types';

// Default Configuration
const DEFAULT_CONFIG: PuzzleConfig = {
  gridSize: 6,
  pieceSize: 1.5,
  roughness: 0.2,
  metalness: 0.1,
  color: '#e2e2e2',
  seed: 12345
};

export type TextureMode = 'color' | 'image' | 'camera';

function App() {
  const [config, setConfig] = useState<PuzzleConfig>(DEFAULT_CONFIG);
  const [explosion, setExplosion] = useState(0); // 0 = Assembled, 1 = Fully Exploded
  const [textureMode, setTextureMode] = useState<TextureMode>('color');

  // Generate puzzle data whenever grid size or seed changes
  const pieces: PuzzlePieceData[] = useMemo(() => {
    return generatePuzzleData(config.gridSize, config.seed);
  }, [config.gridSize, config.seed]);

  const handleRegenerate = () => {
    setConfig(prev => ({ ...prev, seed: Math.floor(Math.random() * 10000) }));
  };

  return (
    <div className="relative w-full h-screen bg-[#1a1a1a]">
      {/* 3D Layer */}
      <Suspense fallback={<div className="absolute inset-0 flex items-center justify-center text-white font-mono">Loading Assets...</div>}>
        <Experience 
          pieces={pieces} 
          config={config} 
          explosion={explosion}
          textureMode={textureMode}
        />
      </Suspense>

      {/* UI Layer */}
      <UI 
        explosion={explosion} 
        setExplosion={setExplosion}
        config={config}
        setConfig={setConfig}
        textureMode={textureMode}
        setTextureMode={setTextureMode}
        regenerate={handleRegenerate}
      />
    </div>
  );
}

export default App;