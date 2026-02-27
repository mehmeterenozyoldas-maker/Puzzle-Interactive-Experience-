import * as THREE from 'three';
import { PuzzlePieceData, EdgeMap } from '../types';

// Constants for piece curvature
const TAB_SIZE = 0.25; // Size of the jigsaw knob relative to piece size (0-1)
const JITTER = 0.05; // Randomness in curvature

/**
 * Generates a grid of puzzle piece definitions.
 * It randomly assigns tabs/slots to internal edges and flat edges to borders.
 */
export const generatePuzzleData = (gridSize: number, seed: number): PuzzlePieceData[] => {
  const pieces: PuzzlePieceData[] = [];
  const verticalEdges: EdgeMap = {}; // Tracks vertical borders between columns
  const horizontalEdges: EdgeMap = {}; // Tracks horizontal borders between rows

  // Pseudo-random generator function
  const random = () => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const piece: PuzzlePieceData = {
        id: `piece-${row}-${col}`,
        col,
        row,
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        x: col,
        y: -row, // WebGL Y is usually up, so rows go down
      };

      // LEFT EDGE
      if (col === 0) {
        piece.left = 0; // Flat border
      } else {
        // Match the right edge of the previous column
        piece.left = -verticalEdges[`${col - 1},${row}`];
      }

      // RIGHT EDGE
      if (col === gridSize - 1) {
        piece.right = 0; // Flat border
      } else {
        // Randomly decide tab (1) or slot (-1)
        const type = random() > 0.5 ? 1 : -1;
        piece.right = type;
        verticalEdges[`${col},${row}`] = type;
      }

      // TOP EDGE
      if (row === 0) {
        piece.top = 0; // Flat border
      } else {
        // Match bottom of previous row
        piece.top = -horizontalEdges[`${col},${row - 1}`];
      }

      // BOTTOM EDGE
      if (row === gridSize - 1) {
        piece.bottom = 0;
      } else {
        const type = random() > 0.5 ? 1 : -1;
        piece.bottom = type;
        horizontalEdges[`${col},${row}`] = type;
      }

      pieces.push(piece);
    }
  }

  return pieces;
};

/**
 * Creates a THREE.Shape for a single puzzle piece based on its edge configuration.
 * Uses cubic bezier curves to draw the jigsaw shape.
 */
export const createPieceShape = (piece: PuzzlePieceData, size: number): THREE.Shape => {
  const shape = new THREE.Shape();
  const s = size;
  
  // Starting point (Bottom Left)
  shape.moveTo(0, 0);

  // --- BOTTOM EDGE ---
  // If flat, draw line. If tab/slot, draw curve.
  if (piece.bottom === 0) {
    shape.lineTo(s, 0);
  } else {
    drawHorizontalEdge(shape, s, piece.bottom);
  }

  // --- RIGHT EDGE ---
  if (piece.right === 0) {
    shape.lineTo(s, s);
  } else {
    drawVerticalEdge(shape, s, s, piece.right);
  }

  // --- TOP EDGE ---
  // Note: We are drawing counter-clockwise or clockwise depending on implementation.
  // Here we go Bottom-Left -> Bottom-Right -> Top-Right -> Top-Left
  if (piece.top === 0) {
    shape.lineTo(0, s);
  } else {
    drawTopEdge(shape, s, s, piece.top);
  }

  // --- LEFT EDGE ---
  if (piece.left === 0) {
    shape.lineTo(0, 0);
  } else {
    drawLeftEdge(shape, s, 0, piece.left);
  }

  return shape;
};

// Helper to draw a horizontal tab/slot
// direction: 1 = sticking OUT (downwards visually), -1 = sticking IN (upwards)
// But since we are tracing the bottom edge from Left to Right:
// A "tab" (1) on the bottom edge usually sticks "out" of the piece (down relative to piece center).
const drawHorizontalEdge = (shape: THREE.Shape, length: number, sign: number) => {
  const segment = length / 3;
  const tabHeight = (length * TAB_SIZE) * sign * -1; // -1 because 'out' on bottom is negative Y
  
  const cx = length / 2;
  const cy = 0;

  // Start of curve (1/3 in)
  shape.lineTo(segment, 0);

  // Bezier curve for the knob
  shape.bezierCurveTo(
    cx - segment * 0.5, 0,
    cx - segment * 0.5, tabHeight,
    cx, tabHeight
  );
  shape.bezierCurveTo(
    cx + segment * 0.5, tabHeight,
    cx + segment * 0.5, 0,
    length - segment, 0
  );

  shape.lineTo(length, 0);
};

// Drawing Right Edge (Bottom-Right to Top-Right)
const drawVerticalEdge = (shape: THREE.Shape, x: number, length: number, sign: number) => {
  const segment = length / 3;
  const tabHeight = (length * TAB_SIZE) * sign; // +X is out

  const cy = length / 2;

  shape.lineTo(x, segment);
  
  shape.bezierCurveTo(
    x, cy - segment * 0.5,
    x + tabHeight, cy - segment * 0.5,
    x + tabHeight, cy
  );
  shape.bezierCurveTo(
    x + tabHeight, cy + segment * 0.5,
    x, cy + segment * 0.5,
    x, length - segment
  );

  shape.lineTo(x, length);
};

// Drawing Top Edge (Top-Right to Top-Left)
const drawTopEdge = (shape: THREE.Shape, startX: number, y: number, sign: number) => {
  const length = startX; 
  const segment = length / 3;
  const tabHeight = (length * TAB_SIZE) * sign; // +Y is out

  const cx = length / 2;

  shape.lineTo(length - segment, y);

  shape.bezierCurveTo(
    cx + segment * 0.5, y,
    cx + segment * 0.5, y + tabHeight,
    cx, y + tabHeight
  );
  shape.bezierCurveTo(
    cx - segment * 0.5, y + tabHeight,
    cx - segment * 0.5, y,
    segment, y
  );

  shape.lineTo(0, y);
};

// Drawing Left Edge (Top-Left to Bottom-Left)
const drawLeftEdge = (shape: THREE.Shape, length: number, x: number, sign: number) => {
  const segment = length / 3;
  const tabHeight = (length * TAB_SIZE) * sign * -1; // -X is out

  const cy = length / 2;

  shape.lineTo(x, length - segment);

  shape.bezierCurveTo(
    x, cy + segment * 0.5,
    x + tabHeight, cy + segment * 0.5,
    x + tabHeight, cy
  );
  shape.bezierCurveTo(
    x + tabHeight, cy - segment * 0.5,
    x, cy - segment * 0.5,
    x, segment
  );

  shape.lineTo(x, 0);
};