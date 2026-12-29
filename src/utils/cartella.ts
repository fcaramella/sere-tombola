export type CartellaCell = number | null;
export type CartellaGrid = CartellaCell[][]; // 3 rows × 9 cols

export interface Cartella {
  id: string;
  label: string;
  grid: CartellaGrid;
}

export type PrizeType = 'ambo' | 'terno' | 'quaterna' | 'cinquina' | 'tombola';

export const PRIZE_LABELS: Record<PrizeType, string> = {
  ambo: 'Ambo',
  terno: 'Terno',
  quaterna: 'Quaterna',
  cinquina: 'Cinquina',
  tombola: 'Tombola!',
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getColumnPool(col: number): number[] {
  if (col === 0) return [1, 2, 3, 4, 5, 6, 7, 8, 9];
  if (col === 8) return [80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90];
  const start = col * 10;
  return Array.from({ length: 10 }, (_, i) => start + i);
}

/**
 * Generates an authentic Italian Tombola cartella (3 rows × 9 columns):
 * - 15 numbers total, 5 per row
 * - Every column has 1 to 3 numbers (so no empty column)
 * - Numbers in each column are sorted ascending top to bottom
 * - Column ranges: 0 => 1-9, 1 => 10-19, ..., 8 => 80-90
 */
export function generateCartella(index = 1): Cartella {
  // Determine count per column (sum = 15, each in [1, 3])
  const colCounts = Array(9).fill(1);
  let remaining = 6;
  const colIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  while (remaining > 0) {
    const candidates = shuffle(colIndices).filter((c) => colCounts[c] < 3);
    const chosen = candidates[0];
    colCounts[chosen]++;
    remaining--;
  }

  // Assign numbers to rows such that each row has exactly 5 numbers
  // Retry quickly until balanced (always succeeds in a couple tries)
  let rows: boolean[][] = [];
  for (let attempt = 0; attempt < 100; attempt++) {
    rows = [
      Array(9).fill(false),
      Array(9).fill(false),
      Array(9).fill(false),
    ];
    const rowCounts = [0, 0, 0];

    // Assign 3-count columns first
    const order = [...colIndices].sort((a, b) => colCounts[b] - colCounts[a] || Math.random() - 0.5);
    let ok = true;
    for (const c of order) {
      const k = colCounts[c];
      const availableRows = [0, 1, 2]
        .filter((r) => rowCounts[r] < 5)
        .sort((a, b) => rowCounts[a] - rowCounts[b] || Math.random() - 0.5);
      if (availableRows.length < k) {
        ok = false;
        break;
      }
      for (let i = 0; i < k; i++) {
        const r = availableRows[i];
        rows[r][c] = true;
        rowCounts[r]++;
      }
    }
    if (ok && rowCounts[0] === 5 && rowCounts[1] === 5 && rowCounts[2] === 5) {
      break;
    }
  }

  // Fill each column with sorted unique random numbers from its pool
  const grid: CartellaGrid = [
    Array(9).fill(null),
    Array(9).fill(null),
    Array(9).fill(null),
  ];

  for (let c = 0; c < 9; c++) {
    const pool = shuffle(getColumnPool(c));
    const chosen = pool.slice(0, colCounts[c]).sort((a, b) => a - b);
    let idx = 0;
    for (let r = 0; r < 3; r++) {
      if (rows[r][c]) {
        grid[r][c] = chosen[idx++];
      }
    }
  }

  const id = `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}-${index}`;
  return {
    id,
    label: `Cartella #${index}`,
    grid,
  };
}

export function generateCartelleSet(count: number, startIndex = 1): Cartella[] {
  return Array.from({ length: count }, (_, i) => generateCartella(startIndex + i));
}

export function getCartellaNumbers(cartella: Cartella): number[] {
  const nums: number[] = [];
  for (const row of cartella.grid) {
    for (const cell of row) {
      if (cell !== null) nums.push(cell);
    }
  }
  return nums;
}

/**
 * Evaluates the best achieved prize on a cartella given a set of marked numbers.
 */
export function evaluateCartellaPrize(cartella: Cartella, marked: Set<number>): PrizeType | null {
  let maxRow = 0;
  let totalMarked = 0;
  for (const row of cartella.grid) {
    let rowHits = 0;
    for (const cell of row) {
      if (cell !== null && marked.has(cell)) {
        rowHits++;
        totalMarked++;
      }
    }
    if (rowHits > maxRow) maxRow = rowHits;
  }
  if (totalMarked === 15) return 'tombola';
  if (maxRow >= 5) return 'cinquina';
  if (maxRow === 4) return 'quaterna';
  if (maxRow === 3) return 'terno';
  if (maxRow === 2) return 'ambo';
  return null;
}

/**
 * Builds the 6 classic "cartelloni" blocks of the Italian Tabellone (1–90).
 * Each block is 3 rows × 5 columns = 15 numbers.
 */
export function getTabelloneBlocks(): number[][][] {
  // Block 0: 1-5, 11-15, 21-25
  // Block 1: 6-10, 16-20, 26-30
  // Block 2: 31-35, 41-45, 51-55
  // Block 3: 36-40, 46-50, 56-60
  // Block 4: 61-65, 71-75, 81-85
  // Block 5: 66-70, 76-80, 86-90
  const blocks: number[][][] = [];
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 2; bc++) {
      const block: number[][] = [];
      for (let r = 0; r < 3; r++) {
        const start = br * 30 + r * 10 + bc * 5 + 1;
        block.push([start, start + 1, start + 2, start + 3, start + 4]);
      }
      blocks.push(block);
    }
  }
  return blocks;
}
