import {
  CascadeStep,
  GemCell,
  GemKind,
  GridCoord,
  LearningMode,
  LetterCase,
} from '../types/game';

export const BOARD_SIZE = 6;

export const GEM_KINDS: GemKind[] = [
  'ruby',
  'sapphire',
  'emerald',
  'sunburst',
  'amethyst',
  'tangerine',
];

let nextTileId = 1;

export function allocateTileId(): number {
  return nextTileId++;
}

function randomGemKind(exclude: GemKind[] = []): GemKind {
  const pool =
    exclude.length > 0
      ? GEM_KINDS.filter((k) => !exclude.includes(k))
      : GEM_KINDS;
  const list = pool.length > 0 ? pool : GEM_KINDS;
  return list[Math.floor(Math.random() * list.length)];
}

function pickLetterCase(mode: LearningMode): LetterCase {
  if (mode === 'case_mix') {
    return Math.random() < 0.5 ? 'upper' : 'lower';
  }
  return 'upper';
}

export type BoardGrid = GemCell[][];

export function cloneBoard(board: BoardGrid): BoardGrid {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

export function areAdjacent(a: GridCoord, b: GridCoord): boolean {
  const dr = Math.abs(a.row - b.row);
  const dc = Math.abs(a.col - b.col);
  return dr + dc === 1;
}

export function findMatches(board: BoardGrid): GridCoord[] {
  const matchedKeys = new Set<string>();

  // Horizontal runs of 3+
  for (let r = 0; r < BOARD_SIZE; r++) {
    let runStart = 0;
    for (let c = 1; c <= BOARD_SIZE; c++) {
      const same =
        c < BOARD_SIZE && board[r][c].kind === board[r][runStart].kind;
      if (!same) {
        const runLen = c - runStart;
        if (runLen >= 3) {
          for (let k = runStart; k < c; k++) {
            matchedKeys.add(`${r},${k}`);
          }
        }
        runStart = c;
      }
    }
  }

  // Vertical runs of 3+
  for (let c = 0; c < BOARD_SIZE; c++) {
    let runStart = 0;
    for (let r = 1; r <= BOARD_SIZE; r++) {
      const same =
        r < BOARD_SIZE && board[r][c].kind === board[runStart][c].kind;
      if (!same) {
        const runLen = r - runStart;
        if (runLen >= 3) {
          for (let k = runStart; k < r; k++) {
            matchedKeys.add(`${k},${c}`);
          }
        }
        runStart = r;
      }
    }
  }

  const coords: GridCoord[] = [];
  matchedKeys.forEach((key) => {
    const [r, c] = key.split(',').map(Number);
    coords.push({ row: r, col: c });
  });
  return coords;
}

export function findValidMove(
  board: BoardGrid,
  preferredKind?: GemKind | null
): [GridCoord, GridCoord] | null {
  const test = cloneBoard(board);
  let fallbackMove: [GridCoord, GridCoord] | null = null;

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      // Try swapping right
      if (c + 1 < BOARD_SIZE) {
        const tmp = test[r][c];
        test[r][c] = test[r][c + 1];
        test[r][c + 1] = tmp;
        const matches = findMatches(test);
        if (matches.length >= 3) {
          const pair: [GridCoord, GridCoord] = [
            { row: r, col: c },
            { row: r, col: c + 1 },
          ];
          if (
            preferredKind &&
            matches.some((m) => test[m.row][m.col].kind === preferredKind)
          ) {
            return pair;
          }
          if (!fallbackMove) fallbackMove = pair;
        }
        test[r][c + 1] = test[r][c];
        test[r][c] = tmp;
      }

      // Try swapping down
      if (r + 1 < BOARD_SIZE) {
        const tmp = test[r][c];
        test[r][c] = test[r + 1][c];
        test[r + 1][c] = tmp;
        const matches = findMatches(test);
        if (matches.length >= 3) {
          const pair: [GridCoord, GridCoord] = [
            { row: r, col: c },
            { row: r + 1, col: c },
          ];
          if (
            preferredKind &&
            matches.some((m) => test[m.row][m.col].kind === preferredKind)
          ) {
            return pair;
          }
          if (!fallbackMove) fallbackMove = pair;
        }
        test[r + 1][c] = test[r][c];
        test[r][c] = tmp;
      }
    }
  }
  return fallbackMove;
}

export function createInitialBoard(mode: LearningMode = 'abc'): BoardGrid {
  for (let attempt = 0; attempt < 40; attempt++) {
    const grid: BoardGrid = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      const row: GemCell[] = [];
      for (let c = 0; c < BOARD_SIZE; c++) {
        const excluded: GemKind[] = [];
        if (c >= 2 && row[c - 1].kind === row[c - 2].kind) {
          excluded.push(row[c - 1].kind);
        }
        if (r >= 2 && grid[r - 1][c].kind === grid[r - 2][c].kind) {
          excluded.push(grid[r - 1][c].kind);
        }
        row.push({
          id: allocateTileId(),
          kind: randomGemKind(excluded),
          row: r,
          col: c,
          letterCase: pickLetterCase(mode),
        });
      }
      grid.push(row);
    }

    if (findMatches(grid).length === 0 && findValidMove(grid) !== null) {
      return grid;
    }
  }

  // Fallback deterministic solvable pattern
  const fallback: BoardGrid = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    const row: GemCell[] = [];
    for (let c = 0; c < BOARD_SIZE; c++) {
      const kind = GEM_KINDS[(r * 2 + c) % GEM_KINDS.length];
      row.push({
        id: allocateTileId(),
        kind,
        row: r,
        col: c,
        letterCase: pickLetterCase(mode),
      });
    }
    fallback.push(row);
  }
  fallback[0][0].kind = 'ruby';
  fallback[0][1].kind = 'ruby';
  fallback[1][2].kind = 'ruby';
  return fallback;
}

export interface MoveResolution {
  valid: boolean;
  cascades: CascadeStep[];
  finalBoard: BoardGrid;
  totalCoins: number;
  totalScore: number;
  shuffled: boolean;
}

export function resolveSwapMove(
  board: BoardGrid,
  from: GridCoord,
  to: GridCoord,
  mode: LearningMode = 'abc'
): MoveResolution {
  if (!areAdjacent(from, to)) {
    return {
      valid: false,
      cascades: [],
      finalBoard: board,
      totalCoins: 0,
      totalScore: 0,
      shuffled: false,
    };
  }

  const working = cloneBoard(board);
  const cellA = working[from.row][from.col];
  const cellB = working[to.row][to.col];

  working[from.row][from.col] = { ...cellB, row: from.row, col: from.col };
  working[to.row][to.col] = { ...cellA, row: to.row, col: to.col };

  let matched = findMatches(working);
  if (matched.length < 3) {
    return {
      valid: false,
      cascades: [],
      finalBoard: board,
      totalCoins: 0,
      totalScore: 0,
      shuffled: false,
    };
  }

  const cascades: CascadeStep[] = [];
  let comboLevel = 1;
  let totalCoins = 0;
  let totalScore = 0;

  while (matched.length >= 3) {
    const matchedSet = new Set(matched.map((m) => `${m.row},${m.col}`));
    const matchedKinds = matched.map((m) => working[m.row][m.col].kind);

    const count = matched.length;
    const baseCoins = count * 5 + (count >= 4 ? (count - 3) * 10 : 0);
    const coinsEarned = baseCoins * comboLevel;
    const scoreEarned = count * 50 * comboLevel;

    totalCoins += coinsEarned;
    totalScore += scoreEarned;

    const movedTiles: CascadeStep['movedTiles'] = [];
    const spawnedTiles: CascadeStep['spawnedTiles'] = [];

    for (let c = 0; c < BOARD_SIZE; c++) {
      const survivors: GemCell[] = [];
      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        if (!matchedSet.has(`${r},${c}`)) {
          survivors.push(working[r][c]);
        }
      }

      const missingCount = BOARD_SIZE - survivors.length;
      let writeRow = BOARD_SIZE - 1;

      for (const tile of survivors) {
        const prevRow = tile.row;
        const updatedTile: GemCell = { ...tile, row: writeRow, col: c };
        working[writeRow][c] = updatedTile;
        if (prevRow !== writeRow) {
          movedTiles.push({
            id: tile.id,
            fromRow: prevRow,
            toRow: writeRow,
            col: c,
          });
        }
        writeRow--;
      }

      for (let s = 0; s < missingCount; s++) {
        const targetRow = writeRow;
        const spawnFromRow = targetRow - missingCount;
        const newCell: GemCell = {
          id: allocateTileId(),
          kind: randomGemKind(),
          row: targetRow,
          col: c,
          letterCase: pickLetterCase(mode),
        };
        working[targetRow][c] = newCell;
        spawnedTiles.push({
          id: newCell.id,
          kind: newCell.kind,
          letterCase: newCell.letterCase,
          fromRow: spawnFromRow,
          toRow: targetRow,
          col: c,
        });
        writeRow--;
      }
    }

    cascades.push({
      matchedCells: matched,
      matchedKinds,
      coinsEarned,
      scoreEarned,
      comboLevel,
      movedTiles,
      spawnedTiles,
    });

    comboLevel++;
    matched = findMatches(working);
  }

  let finalBoard = working;
  let shuffled = false;

  if (findValidMove(finalBoard) === null) {
    finalBoard = createInitialBoard(mode);
    shuffled = true;
  }

  return {
    valid: true,
    cascades,
    finalBoard,
    totalCoins,
    totalScore,
    shuffled,
  };
}
