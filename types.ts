export interface PuzzleConfig {
  gridSize: number; // e.g., 6 for a 6x6 grid
  pieceSize: number;
  roughness: number;
  metalness: number;
  color: string;
  seed: number;
}

export interface PuzzlePieceData {
  id: string;
  col: number;
  row: number;
  // Edge types: 0 = flat, 1 = tab (out), -1 = slot (in)
  top: number;
  right: number;
  bottom: number;
  left: number;
  // Calculated purely for positioning
  x: number;
  y: number;
}

export type EdgeMap = Record<string, number>; // key: "x,y,orientation" -> value