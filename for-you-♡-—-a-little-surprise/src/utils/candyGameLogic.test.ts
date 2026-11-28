import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areAdjacent,
  BOARD_COLS,
  BOARD_ROWS,
  countRemainingSealed,
  createInitialBoard,
  createSealedGrid,
  findMatches,
  findValidHint,
  pickRandomReward,
  resolveSingleMatchWave,
  trySwap,
  type CandyBoard,
} from './candyGameLogic';
import type { GameRewardItem } from '../data/surpriseConfig';

test('createInitialBoard generates 5x5 grid with zero pre-matches and at least one valid move', () => {
  const board = createInitialBoard(BOARD_ROWS, BOARD_COLS);
  assert.equal(board.length, 5);
  assert.equal(board[0].length, 5);
  assert.equal(findMatches(board).length, 0);
  assert.ok(findValidHint(board) !== null);
});

test('areAdjacent accepts orthogonal neighbors and rejects diagonals or self', () => {
  assert.equal(areAdjacent({ row: 1, col: 1 }, { row: 1, col: 2 }), true);
  assert.equal(areAdjacent({ row: 1, col: 1 }, { row: 2, col: 1 }), true);
  assert.equal(areAdjacent({ row: 1, col: 1 }, { row: 2, col: 2 }), false);
  assert.equal(areAdjacent({ row: 1, col: 1 }, { row: 1, col: 1 }), false);
  assert.equal(areAdjacent({ row: 0, col: 0 }, { row: 0, col: 2 }), false);
});

test('trySwap rejects non-matching swap and accepts swap forming a 3-in-a-row', () => {
  const board: CandyBoard = [
    ['strawberry-heart', 'strawberry-heart', 'sakura-flower', 'lavender-star', 'mint-clover'],
    ['peach-ribbon', 'mint-clover', 'strawberry-heart', 'peach-ribbon', 'lavender-star'],
    ['lavender-star', 'peach-ribbon', 'mint-clover', 'sakura-flower', 'peach-ribbon'],
    ['mint-clover', 'lavender-star', 'peach-ribbon', 'mint-clover', 'sakura-flower'],
    ['sakura-flower', 'mint-clover', 'lavender-star', 'peach-ribbon', 'mint-clover'],
  ];

  // Swapping (0,2) sakura-flower and (1,2) strawberry-heart creates horizontal 3x strawberry-heart on row 0
  const good = trySwap(board, { row: 0, col: 2 }, { row: 1, col: 2 });
  assert.equal(good.valid, true);
  assert.equal(good.matchedCells.length, 3);

  // Swapping (2,0) lavender-star and (2,1) peach-ribbon creates no match
  const bad = trySwap(board, { row: 2, col: 0 }, { row: 2, col: 1 });
  assert.equal(bad.valid, false);
  assert.equal(bad.matchedCells.length, 0);
});

test('resolveSingleMatchWave clears matched cells, breaks heart seals, and drops gravity', () => {
  const board: CandyBoard = [
    ['sakura-flower', 'mint-clover', 'peach-ribbon', 'lavender-star', 'mint-clover'],
    ['lavender-star', 'peach-ribbon', 'mint-clover', 'sakura-flower', 'peach-ribbon'],
    ['strawberry-heart', 'strawberry-heart', 'strawberry-heart', 'mint-clover', 'lavender-star'],
    ['mint-clover', 'lavender-star', 'peach-ribbon', 'sakura-flower', 'mint-clover'],
    ['peach-ribbon', 'sakura-flower', 'mint-clover', 'lavender-star', 'sakura-flower'],
  ];
  const sealed = createSealedGrid(5, 5, true);
  assert.equal(countRemainingSealed(sealed), 25);

  const wave = resolveSingleMatchWave(board, sealed, () => 0.4);
  assert.equal(wave.clearedCandyCells.length, 3);
  assert.equal(wave.newlyUnsealedCount, 3);
  assert.equal(countRemainingSealed(wave.sealed), 22);
  assert.equal(wave.sealed[2][0], false);
  assert.equal(wave.sealed[2][1], false);
  assert.equal(wave.sealed[2][2], false);
  // Gravity brought row 1 items down to row 2
  assert.equal(wave.board[2][0], 'lavender-star');
  assert.equal(wave.board[2][1], 'peach-ribbon');
  assert.equal(wave.board[2][2], 'mint-clover');
});

test('resolveSingleMatchWave triggers full-row bonus clear for 4-in-a-row matches', () => {
  const board: CandyBoard = [
    ['lavender-star', 'peach-ribbon', 'mint-clover', 'peach-ribbon', 'lavender-star'],
    ['strawberry-heart', 'strawberry-heart', 'strawberry-heart', 'strawberry-heart', 'mint-clover'],
    ['mint-clover', 'lavender-star', 'peach-ribbon', 'mint-clover', 'peach-ribbon'],
    ['peach-ribbon', 'mint-clover', 'lavender-star', 'peach-ribbon', 'mint-clover'],
    ['lavender-star', 'peach-ribbon', 'mint-clover', 'lavender-star', 'peach-ribbon'],
  ];
  const sealed = createSealedGrid(5, 5, true);
  const wave = resolveSingleMatchWave(board, sealed, () => 0.1);
  assert.equal(wave.newlyUnsealedCount, 5);
  assert.equal(countRemainingSealed(wave.sealed), 20);
  assert.equal(wave.sealed[1].every((cell) => cell === false), true);
});

test('pickRandomReward selects from configured rewards deterministically with custom rng', () => {
  const rewards: GameRewardItem[] = [
    { id: 'r1', icon: 'kiss', title: 'จุ๊บ 1 ที', description: 'จูบเบาๆ' },
    { id: 'r2', icon: 'cheek', title: 'หอมแก้ม', description: 'ซ้ายขวา' },
    { id: 'r3', icon: 'hug', title: 'กอดแน่นๆ', description: '1 นาที' },
  ];

  assert.equal(pickRandomReward(rewards, () => 0)?.id, 'r1');
  assert.equal(pickRandomReward(rewards, () => 0.45)?.id, 'r2');
  assert.equal(pickRandomReward(rewards, () => 0.9)?.id, 'r3');
  assert.equal(pickRandomReward([], () => 0.5), null);
});
