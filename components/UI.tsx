import React from 'react';
import { PuzzleConfig } from '../types';
import { TextureMode } from '../App';

interface Props {
  explosion: number;
  setExplosion: (v: number) => void;
  config: PuzzleConfig;
  setConfig: (v: PuzzleConfig) => void;
  textureMode: TextureMode;
  setTextureMode: (v: TextureMode) => void;
  regenerate: () => void;
}

export const UI: React.FC<Props> = ({
  explosion,
  setExplosion,
  config,
  setConfig,
  textureMode,
  setTextureMode,
  regenerate
}) => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-6 flex flex-col justify-between">
      {/* Header */}
      <header className="pointer-events-auto flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tighter uppercase font-mono">
            Iso<span className="text-cyan-500">Puzzle</span>
          </h1>
          <p className="text-gray-400 text-xs font-mono mt-1 max-w-xs">
            Procedural Geometry System v4.5
          </p>
        </div>
        
        <div className="bg-black/50 backdrop-blur-md p-4 rounded-lg border border-white/10 w-64">
           <div className="space-y-4">
             <div>
               <label className="text-xs text-gray-400 font-mono uppercase block mb-2">Explosion Factor</label>
               <input 
                 type="range" 
                 min="0" 
                 max="1" 
                 step="0.001" 
                 value={explosion} 
                 onChange={(e) => setExplosion(parseFloat(e.target.value))}
                 className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
               />
               <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                 <span>ASSEMBLED</span>
                 <span>EXPLODED</span>
               </div>
             </div>
           </div>
        </div>
      </header>

      {/* Footer Controls */}
      <footer className="pointer-events-auto flex justify-between items-end">
        <div className="bg-black/50 backdrop-blur-md p-4 rounded-lg border border-white/10 space-y-4 w-72">
            <div>
              <label className="text-xs text-gray-400 font-mono uppercase block mb-2">Grid Complexity: {config.gridSize}x{config.gridSize}</label>
              <input 
                 type="range" 
                 min="3" 
                 max="12" 
                 step="1" 
                 value={config.gridSize} 
                 onChange={(e) => setConfig({...config, gridSize: parseInt(e.target.value)})}
                 className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
               />
            </div>

            <div>
               <label className="text-xs text-gray-400 font-mono uppercase block mb-2">Texture Source</label>
               <div className="flex bg-gray-800 rounded p-1 gap-1">
                 {(['color', 'image', 'camera'] as TextureMode[]).map((mode) => (
                   <button
                     key={mode}
                     onClick={() => setTextureMode(mode)}
                     className={`flex-1 py-1 text-[10px] font-mono uppercase rounded transition-all ${
                       textureMode === mode 
                         ? 'bg-cyan-500 text-black font-bold shadow-sm' 
                         : 'text-gray-400 hover:text-white hover:bg-white/10'
                     }`}
                   >
                     {mode}
                   </button>
                 ))}
               </div>
            </div>

            <button 
                onClick={regenerate}
                className="w-full py-2 bg-white/10 hover:bg-cyan-500 hover:text-black transition-colors text-white font-mono text-xs uppercase border border-white/20 rounded"
            >
                Regenerate Geometry
            </button>
        </div>

        <div className="text-right">
             <div className="text-xs font-mono text-gray-500">
                RENDER: WEBGL 2.0<br/>
                PIECES: {config.gridSize * config.gridSize}<br/>
                SEED: {config.seed}
             </div>
        </div>
      </footer>
    </div>
  );
};