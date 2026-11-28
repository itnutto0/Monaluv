import type { GameRewardItem } from '../data/surpriseConfig';

export const BOARD_ROWS = 5;
export const BOARD_COLS = 5;

export type CandyKind =
  | 'strawberry-heart'
  | 'sakura-flower'
  | 'lavender-star'
  | 'peach-ribbon'
  | 'mint-clover';

export const CANDY_KINDS: readonly CandyKind[] = [
  'strawberry-heart',
  'sakura-flower',
  'lavender-star',
  'peach-ribbon',
  'mint-clover',
] as const;

export const ACTIVE_CANDY_KINDS: readonly CandyKind[] = [
  'strawberry-heart',
  'lavender-star',
  'peach-ribbon',
  'mint-clover',
] as const;

export const CANDY_LABELS: Record<CandyKind, string> = {
  'strawberry-heart': 'ลูกกวาดหัวใจสตรอว์เบอร์รี',
  'sakura-flower': 'ขนมดอกซากุระ',
  'lavender-star': 'ดาวลาเวนเดอร์',
  'peach-ribbon': 'โบว์พีชหวาน',
  'mint-clover': 'ใบโคลเวอร์มิ้นท์',
};

export interface GridPos {
  row: number;
  col: number;
}

export interface CellCoord extends GridPos {
  key: string;
}

export type CandyBoard = CandyKind[][];
export type SealedGrid = boolean[][];

export interface SwapValidationResult {
  valid: boolean;
  board: CandyBoard;
  matchedCells: GridPos[];
}

export interface StepResolutionResult {
  board: CandyBoard;
  sealed: SealedGrid;
  clearedCandyCells: GridPos[];
  newlyUnsealedCount: number;
}

export function posKey(row: number, col: number): string {
  return `${row}-${col}`;
}

export function cloneBoard(board: CandyBoard): CandyBoard {
  return board.map((row) => [...row]);
}

export function cloneSealed(sealed: SealedGrid): SealedGrid {
  return sealed.map((row) => [...row]);
}

export function createSealedGrid(
  rows = BOARD_ROWS,
  cols = BOARD_COLS,
  initialSealed = true,
): SealedGrid {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => initialSealed));
}

export function countRemainingSealed(sealed: SealedGrid): number {
  let count = 0;
  for (const row of sealed) {
    for (const cell of row) {
      if (cell) count++;
    }
  }
  return count;
}

export function areAdjacent(a: GridPos, b: GridPos): boolean {
  const dr = Math.abs(a.row - b.row);
  const dc = Math.abs(a.col - b.col);
  return dr + dc === 1;
}

/**
 * Finds all horizontal and vertical runs of >= 3 identical candies.
 */
export function findMatches(board: CandyBoard): GridPos[] {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const matched = new Map<string, GridPos>();

  // Horizontal runs
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      const kind = board[r][c];
      let end = c + 1;
      while (end < cols && board[r][end] === kind) {
        end++;
      }
      if (end - c >= 3) {
        for (let k = c; k < end; k++) {
          matched.set(posKey(r, k), { row: r, col: k });
        }
      }
      c = end;
    }
  }

  // Vertical runs
  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows) {
      const kind = board[r][c];
      let end = r + 1;
      while (end < rows && board[end][c] === kind) {
        end++;
      }
      if (end - r >= 3) {
        for (let k = r; k < end; k++) {
          matched.set(posKey(k, c), { row: k, col: c });
        }
      }
      r = end;
    }
  }

  return Array.from(matched.values());
}

function swapInPlace(board: CandyBoard, a: GridPos, b: GridPos): void {
  const temp = board[a.row][a.col];
  board[a.row][a.col] = board[b.row][b.col];
  board[b.row][b.col] = temp;
}

/**
 * Finds one valid adjacent swap that creates at least one match-3, or null if deadlocked.
 */
export function findValidHint(board: CandyBoard): [GridPos, GridPos] | null {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const probe = cloneBoard(board);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const current: GridPos = { row: r, col: c };
      const neighbors: GridPos[] = [
        { row: r, col: c + 1 },
        { row: r + 1, col: c },
      ];
      for (const next of neighbors) {
        if (next.row >= rows || next.col >= cols) continue;
        if (probe[current.row][current.col] === probe[next.row][next.col]) continue;
        swapInPlace(probe, current, next);
        const matches = findMatches(probe);
        swapInPlace(probe, current, next);
        if (matches.length > 0) {
          return [current, next];
        }
      }
    }
  }

  return null;
}

function pickRandomCandy(rng: () => number, exclude: Set<CandyKind>): CandyKind {
  const pool = ACTIVE_CANDY_KINDS.filter((kind) => !exclude.has(kind));
  const candidates = pool.length > 0 ? pool : ACTIVE_CANDY_KINDS;
  const index = Math.floor(rng() * candidates.length) % candidates.length;
  return candidates[index];
}

/**
 * Generates an initial board with ZERO pre-existing matches and AT LEAST ONE valid swap.
 */
export function createInitialBoard(
  rows = BOARD_ROWS,
  cols = BOARD_COLS,
  rng: () => number = Math.random,
): CandyBoard {
  for (let attempt = 0; attempt < 40; attempt++) {
    const board: CandyBoard = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => CANDY_KINDS[0]),
    );

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const excluded = new Set<CandyKind>();
        if (c >= 2 && board[r][c - 1] === board[r][c - 2]) {
          excluded.add(board[r][c - 1]);
        }
        if (r >= 2 && board[r - 1][c] === board[r - 2][c]) {
          excluded.add(board[r - 1][c]);
        }
        board[r][c] = pickRandomCandy(rng, excluded);
      }
    }

    if (findValidHint(board)) {
      return board;
    }
  }

  // Deterministic guaranteed-playable fallback layout
  const fallback: CandyBoard = [
    ['strawberry-heart', 'sakura-flower', 'lavender-star', 'peach-ribbon', 'mint-clover'],
    ['peach-ribbon', 'mint-clover', 'strawberry-heart', 'sakura-flower', 'lavender-star'],
    ['lavender-star', 'peach-ribbon', 'sakura-flower', 'mint-clover', 'strawberry-heart'],
    ['mint-clover', 'strawberry-heart', 'peach-ribbon', 'lavender-star', 'sakura-flower'],
    ['sakura-flower', 'lavender-star', 'strawberry-heart', 'mint-clover', 'peach-ribbon'],
  ];
  return fallback.slice(0, rows).map((r) => r.slice(0, cols));
}

/**
 * Reshuffles candies cleanly when needed without changing which cells remain sealed.
 */
export function shuffleBoardNoMatches(
  rows = BOARD_ROWS,
  cols = BOARD_COLS,
  rng: () => number = Math.random,
): CandyBoard {
  return createInitialBoard(rows, cols, rng);
}

/**
 * Validates and performs an adjacent swap if it forms >= 1 match.
 */
export function trySwap(
  board: CandyBoard,
  posA: GridPos,
  posB: GridPos,
): SwapValidationResult {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const inBounds = (p: GridPos) => p.row >= 0 && p.row < rows && p.col >= 0 && p.col < cols;

  if (!inBounds(posA) || !inBounds(posB) || !areAdjacent(posA, posB)) {
    return { valid: false, board: cloneBoard(board), matchedCells: [] };
  }

  if (board[posA.row][posA.col] === board[posB.row][posB.col]) {
    return { valid: false, board: cloneBoard(board), matchedCells: [] };
  }

  const swapped = cloneBoard(board);
  swapInPlace(swapped, posA, posB);
  const matchedCells = findMatches(swapped);

  if (matchedCells.length === 0) {
    return { valid: false, board: cloneBoard(board), matchedCells: [] };
  }

  return {
    valid: true,
    board: swapped,
    matchedCells,
  };
}

/**
 * Clears one wave of matched candies, breaks seals underneath, applies gravity, and refills top slots.
 */
export function resolveSingleMatchWave(
  board: CandyBoard,
  sealed: SealedGrid,
  rng: () => number = Math.random,
): StepResolutionResult {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const baseMatches = findMatches(board);

  if (baseMatches.length === 0) {
    return {
      board: cloneBoard(board),
      sealed: cloneSealed(sealed),
      clearedCandyCells: [],
      newlyUnsealedCount: 0,
    };
  }

  // Bonus line burst if any horizontal or vertical run has >= 4 candies
  const expanded = new Map<string, GridPos>();
  for (const m of baseMatches) {
    expanded.set(posKey(m.row, m.col), m);
  }

  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      const kind = board[r][c];
      let end = c + 1;
      while (end < cols && board[r][end] === kind) end++;
      if (end - c >= 4) {
        for (let k = 0; k < cols; k++) {
          expanded.set(posKey(r, k), { row: r, col: k });
        }
      }
      c = end;
    }
  }

  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows) {
      const kind = board[r][c];
      let end = r + 1;
      while (end < rows && board[end][c] === kind) end++;
      if (end - r >= 4) {
        for (let k = 0; k < rows; k++) {
          expanded.set(posKey(k, c), { row: k, col: c });
        }
      }
      r = end;
    }
  }

  const matches = Array.from(expanded.values());
  const nextSealed = cloneSealed(sealed);
  const clearedSet = new Set<string>();
  let newlyUnsealedCount = 0;

  for (const pos of matches) {
    clearedSet.add(posKey(pos.row, pos.col));
    if (nextSealed[pos.row]?.[pos.col]) {
      nextSealed[pos.row][pos.col] = false;
      newlyUnsealedCount++;
    }
  }

  const nextBoard: CandyBoard = cloneBoard(board);

  // Gravity & refill column by column
  for (let c = 0; c < cols; c++) {
    const survivors: CandyKind[] = [];
    for (let r = rows - 1; r >= 0; r--) {
      if (!clearedSet.has(posKey(r, c))) {
        survivors.push(board[r][c]);
      }
    }

    let writeRow = rows - 1;
    for (const kind of survivors) {
      nextBoard[writeRow][c] = kind;
      writeRow--;
    }

    while (writeRow >= 0) {
      const idx = Math.floor(rng() * ACTIVE_CANDY_KINDS.length) % ACTIVE_CANDY_KINDS.length;
      nextBoard[writeRow][c] = ACTIVE_CANDY_KINDS[idx];
      writeRow--;
    }
  }

  return {
    board: nextBoard,
    sealed: nextSealed,
    clearedCandyCells: matches,
    newlyUnsealedCount,
  };
}

export function pickRandomReward(
  rewards: GameRewardItem[],
  rng: () => number = Math.random,
): GameRewardItem | null {
  if (!rewards || rewards.length === 0) return null;
  const idx = Math.floor(rng() * rewards.length) % rewards.length;
  return rewards[idx];
}
