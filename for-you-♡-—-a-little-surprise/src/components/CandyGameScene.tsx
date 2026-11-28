import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Gift, Home, Lightbulb, RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import type { GameRewardItem } from '../data/surpriseConfig';
import {
  areAdjacent,
  BOARD_COLS,
  BOARD_ROWS,
  CANDY_LABELS,
  countRemainingSealed,
  createInitialBoard,
  createSealedGrid,
  findMatches,
  findValidHint,
  pickRandomReward,
  posKey,
  resolveSingleMatchWave,
  shuffleBoardNoMatches,
  trySwap,
  type CandyBoard,
  type GridPos,
  type SealedGrid,
} from '../utils/candyGameLogic';
import { romanticAudio } from '../utils/romanticAudio';
import { CandySprite, RewardBadgeArtwork } from './CandySprites';
import { SoftHeart } from './RomanticIllustrations';

interface CandyGameSceneProps {
  heading: string;
  subtitle: string;
  instruction: string;
  rewardHeading: string;
  rewardSubtitle: string;
  replayButtonLabel: string;
  homeButtonLabel: string;
  rewards: GameRewardItem[];
  onRestartHome: () => void;
}

const TOTAL_CELLS = BOARD_ROWS * BOARD_COLS;

export function CandyGameScene({
  heading,
  subtitle,
  instruction,
  rewardHeading,
  rewardSubtitle,
  replayButtonLabel,
  homeButtonLabel,
  rewards,
  onRestartHome,
}: CandyGameSceneProps) {
  const [board, setBoard] = useState<CandyBoard>(() => createInitialBoard(BOARD_ROWS, BOARD_COLS));
  const [sealed, setSealed] = useState<SealedGrid>(() => createSealedGrid(BOARD_ROWS, BOARD_COLS, true));
  const [selected, setSelected] = useState<GridPos | null>(null);
  const [hintPair, setHintPair] = useState<[GridPos, GridPos] | null>(null);
  const [poppingKeys, setPoppingKeys] = useState<Set<string>>(() => new Set());
  const [shakeKeys, setShakeKeys] = useState<Set<string>>(() => new Set());
  const [isBusy, setIsBusy] = useState(false);
  const [moves, setMoves] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Victory + Random Reward spin state
  const [hasWon, setHasWon] = useState(false);
  const [isSpinningReward, setIsSpinningReward] = useState(false);
  const [previewRewardIndex, setPreviewRewardIndex] = useState(0);
  const [wonReward, setWonReward] = useState<GameRewardItem | null>(null);

  const timersRef = useRef<number[]>([]);
  const pointerStartRef = useRef<{ pos: GridPos; x: number; y: number } | null>(null);
  const suppressNextClickRef = useRef(false);

  const remainingSealed = countRemainingSealed(sealed);
  const clearedCells = TOTAL_CELLS - remainingSealed;
  const progressPct = Math.round((clearedCells / TOTAL_CELLS) * 100);

  const clearPendingTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimers();
      delete document.body.dataset.state;
    };
  }, [clearPendingTimers]);

  useEffect(() => {
    document.body.dataset.state = hasWon ? 'gameover' : 'playing';
  }, [hasWon]);

  const scheduleTimeout = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  const triggerVictory = useCallback(() => {
    setHasWon(true);
    setIsBusy(false);
    setIsSpinningReward(true);
    setWonReward(null);
    romanticAudio.playVictoryFanfare();

    const pool = rewards.length > 0 ? rewards : [];
    const chosen = pickRandomReward(pool);

    if (pool.length <= 1) {
      scheduleTimeout(() => {
        setIsSpinningReward(false);
        setWonReward(chosen);
      }, 650);
      return;
    }

    const spinInterval = window.setInterval(() => {
      setPreviewRewardIndex((prev) => (prev + 1) % pool.length);
    }, 110);
    timersRef.current.push(spinInterval);

    scheduleTimeout(() => {
      window.clearInterval(spinInterval);
      setIsSpinningReward(false);
      setWonReward(chosen);
    }, 1050);
  }, [rewards, scheduleTimeout]);

  const runCascade = useCallback(
    (startBoard: CandyBoard, startSealed: SealedGrid, waveNum: number) => {
      const matches = findMatches(startBoard);
      if (matches.length === 0) {
        setComboCount(0);
        setPoppingKeys(new Set());

        // Check win state
        if (countRemainingSealed(startSealed) === 0) {
          triggerVictory();
          return;
        }

        // Prevent deadlock if no valid swap remains
        if (!findValidHint(startBoard)) {
          const fresh = shuffleBoardNoMatches(BOARD_ROWS, BOARD_COLS);
          setBoard(fresh);
          setStatusMessage('สลับลูกกวาดให้อัตโนมัติเพื่อให้เล่นต่อได้ ♡');
        }
        setIsBusy(false);
        return;
      }

      setComboCount(waveNum);
      romanticAudio.playMatchSfx(waveNum);
      setPoppingKeys(new Set(matches.map((m) => posKey(m.row, m.col))));

      scheduleTimeout(() => {
        const resolved = resolveSingleMatchWave(startBoard, startSealed);
        setBoard(resolved.board);
        setSealed(resolved.sealed);
        setPoppingKeys(new Set());

        if (countRemainingSealed(resolved.sealed) === 0) {
          triggerVictory();
          return;
        }

        // Continue cascading if newly dropped candies form a match
        if (findMatches(resolved.board).length > 0) {
          scheduleTimeout(() => {
            runCascade(resolved.board, resolved.sealed, waveNum + 1);
          }, 160);
        } else {
          setComboCount(0);
          if (!findValidHint(resolved.board)) {
            const fresh = shuffleBoardNoMatches(BOARD_ROWS, BOARD_COLS);
            setBoard(fresh);
            setStatusMessage('สลับลูกกวาดให้อัตโนมัติเพื่อให้เล่นต่อได้ ♡');
          }
          setIsBusy(false);
        }
      }, 230);
    },
    [scheduleTimeout, triggerVictory],
  );

  const attemptSwap = useCallback(
    (posA: GridPos, posB: GridPos) => {
      if (isBusy || hasWon) return;

      setHintPair(null);
      setStatusMessage('');

      const result = trySwap(board, posA, posB);
      if (!result.valid) {
        romanticAudio.playSwapFailSfx();
        setSelected(null);
        const badKeys = new Set([posKey(posA.row, posA.col), posKey(posB.row, posB.col)]);
        setShakeKeys(badKeys);
        scheduleTimeout(() => setShakeKeys(new Set()), 280);
        return;
      }

      setSelected(null);
      setIsBusy(true);
      setMoves((m) => m + 1);
      setBoard(result.board);
      runCascade(result.board, sealed, 1);
    },
    [board, hasWon, isBusy, runCascade, scheduleTimeout, sealed],
  );

  const handleTileClick = (row: number, col: number) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (isBusy || hasWon) return;

    const clicked: GridPos = { row, col };
    if (!selected) {
      setSelected(clicked);
      setHintPair(null);
      return;
    }

    if (selected.row === row && selected.col === col) {
      setSelected(null);
      return;
    }

    if (areAdjacent(selected, clicked)) {
      attemptSwap(selected, clicked);
    } else {
      setSelected(clicked);
      setHintPair(null);
    }
  };

  const handlePointerDown = (row: number, col: number, e: React.PointerEvent) => {
    if (isBusy || hasWon) return;
    pointerStartRef.current = { pos: { row, col }, x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start || isBusy || hasWon) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < 22) return;

    let target: GridPos;
    if (absX > absY) {
      target = { row: start.pos.row, col: start.pos.col + (dx > 0 ? 1 : -1) };
    } else {
      target = { row: start.pos.row + (dy > 0 ? 1 : -1), col: start.pos.col };
    }

    if (
      target.row >= 0 &&
      target.row < BOARD_ROWS &&
      target.col >= 0 &&
      target.col < BOARD_COLS
    ) {
      suppressNextClickRef.current = true;
      attemptSwap(start.pos, target);
    }
  };

  const handleShowHint = () => {
    if (isBusy || hasWon) return;
    const hint = findValidHint(board);
    if (hint) {
      setHintPair(hint);
      setSelected(null);
      setStatusMessage('ลองสลับ 2 ช่องที่กะพริบอยู่นี้ดูนะ ♡');
    } else {
      const fresh = shuffleBoardNoMatches(BOARD_ROWS, BOARD_COLS);
      setBoard(fresh);
      setHintPair(null);
      setStatusMessage('สลับลูกกวาดให้ใหม่แล้วนะ ♡');
    }
  };

  const handleReshuffle = () => {
    if (isBusy || hasWon) return;
    setSelected(null);
    setHintPair(null);
    setBoard(shuffleBoardNoMatches(BOARD_ROWS, BOARD_COLS));
    setStatusMessage('สลับลูกกวาดให้เรียบร้อยแล้ว ♡');
  };

  const handleResetGame = () => {
    clearPendingTimers();
    setBoard(createInitialBoard(BOARD_ROWS, BOARD_COLS));
    setSealed(createSealedGrid(BOARD_ROWS, BOARD_COLS, true));
    setSelected(null);
    setHintPair(null);
    setPoppingKeys(new Set());
    setShakeKeys(new Set());
    setIsBusy(false);
    setMoves(0);
    setComboCount(0);
    setStatusMessage('');
    setHasWon(false);
    setIsSpinningReward(false);
    setWonReward(null);
  };

  const hintSet = new Set(
    hintPair ? [posKey(hintPair[0].row, hintPair[0].col), posKey(hintPair[1].row, hintPair[1].col)] : [],
  );

  const displayedSpinReward =
    rewards[previewRewardIndex % Math.max(rewards.length, 1)] ?? null;

  return (
    <section
      data-scene="game"
      className="animate-scene-in relative z-10 min-h-[calc(100dvh-76px)] flex flex-col justify-center px-3.5 pb-8 pt-1 sm:px-6"
    >
      <div className="w-full max-w-xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-4 sm:mb-5">
          <h1 className="inline-flex items-center justify-center gap-2 font-script text-4xl sm:text-5xl font-bold text-[#80536c] tracking-wide">
            <SoftHeart className="w-6 h-6 sm:w-7 sm:h-7 text-[#e072a8] shrink-0" />
            <span>{heading.replace(/\s*♡\s*$/u, '')}</span>
            <SoftHeart className="w-6 h-6 sm:w-7 sm:h-7 text-[#e072a8] shrink-0" />
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#80536c]/90">{subtitle}</p>
        </div>

        {/* Main Game Panel */}
        <div className="glass-panel rounded-3xl p-4 sm:p-6">
          {/* Compact Perimeter HUD */}
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-[#80536c] mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <SoftHeart className="w-3.5 h-3.5 text-[#e469a4]" />
                  <span>ช่องหัวใจที่เหลือ</span>
                </span>
                <span className="font-semibold tabular-nums" data-testid="remaining-sealed">
                  {remainingSealed} / {TOTAL_CELLS}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/80 border border-[#f5d2e4]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#f3a7cc] via-[#ea7cb4] to-[#c9b0d9] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="shrink-0 rounded-2xl bg-white/80 px-3.5 py-2 text-center border border-white shadow-sm">
              <div className="text-[11px] text-[#957e9c]">เดินไปแล้ว</div>
              <div className="text-sm sm:text-base font-semibold text-[#80536c] tabular-nums" data-testid="moves-count">
                {moves} ครั้ง
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 mb-3 min-h-[22px]">
            <p className="text-xs text-[#957e9c] leading-snug">
              {statusMessage || instruction}
            </p>
            {comboCount > 1 && (
              <span className="shrink-0 text-xs font-semibold text-[#d94f90] animate-bounce">
                Combo x{comboCount}!
              </span>
            )}
          </div>

          {/* 5x5 Candy Grid */}
          <div
            role="grid"
            aria-label="กระดานเกมเรียงลูกกวาด 5 คูณ 5"
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              pointerStartRef.current = null;
            }}
            className="mx-auto grid grid-cols-5 gap-1.5 sm:gap-2.5 max-w-[332px] sm:max-w-[396px] rounded-2xl bg-[#f9e5f1]/65 p-2 sm:p-3 border border-white/90 shadow-inner select-none touch-none"
          >
            {board.map((rowArr, r) =>
              rowArr.map((kind, c) => {
                const key = posKey(r, c);
                const isSealed = sealed[r]?.[c] ?? false;
                const isSelected = selected?.row === r && selected?.col === c;
                const isPopping = poppingKeys.has(key);
                const isShaking = shakeKeys.has(key);
                const isHinted = hintSet.has(key);

                return (
                  <button
                    key={key}
                    type="button"
                    data-cell={key}
                    data-sealed={isSealed ? 'true' : 'false'}
                    data-candy={kind}
                    aria-label={`แถว ${r + 1} คอลัมน์ ${c + 1} ${CANDY_LABELS[kind]} ${
                      isSealed ? 'ยังมีหัวใจคลุมอยู่' : 'ทำลายแล้ว'
                    }`}
                    aria-pressed={isSelected}
                    onClick={() => handleTileClick(r, c)}
                    onPointerDown={(e) => handlePointerDown(r, c, e)}
                    className={`relative aspect-square min-h-[48px] sm:min-h-[60px] flex items-center justify-center rounded-xl sm:rounded-2xl transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#80536c] ${
                      isSealed
                        ? 'bg-gradient-to-br from-[#ffe1f0] to-[#f8c3e0] border-2 border-white shadow-[inset_0_-3px_8px_rgba(219,120,173,0.22),0_4px_10px_-4px_rgba(128,83,108,0.2)] hover:brightness-[1.03]'
                        : 'bg-white/55 border border-white/80 hover:bg-white/75'
                    } ${isSelected ? 'scale-105 ring-3 ring-[#d95389] z-10' : ''} ${
                      isHinted ? 'animate-hint-pulse ring-2 ring-[#e469a4]' : ''
                    } ${isShaking ? 'animate-tile-shake' : ''}`}
                  >
                    {isSealed && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1 right-1.5 text-[10px] leading-none text-[#d95389]/80"
                      >
                        ♥
                      </span>
                    )}
                    <div className={isPopping ? 'animate-candy-pop' : ''}>
                      <CandySprite kind={kind} className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-sm" />
                    </div>
                  </button>
                );
              }),
            )}
          </div>

          {/* Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleShowHint}
              disabled={isBusy || hasWon}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/85 px-4 text-xs sm:text-sm font-medium text-[#80536c] border border-white shadow-sm hover:bg-white cursor-pointer disabled:opacity-50"
            >
              <Lightbulb className="w-4 h-4 text-[#e072a8]" aria-hidden="true" />
              <span>ใบ้ท่า</span>
            </button>

            <button
              type="button"
              onClick={handleReshuffle}
              disabled={isBusy || hasWon}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/85 px-4 text-xs sm:text-sm font-medium text-[#80536c] border border-white shadow-sm hover:bg-white cursor-pointer disabled:opacity-50"
            >
              <Shuffle className="w-4 h-4 text-[#9e7ec2]" aria-hidden="true" />
              <span>สลับกระดาน</span>
            </button>

            <button
              type="button"
              onClick={handleResetGame}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/75 px-4 text-xs sm:text-sm font-medium text-[#957e9c] border border-white hover:bg-white hover:text-[#80536c] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>เริ่มใหม่</span>
            </button>
          </div>

          {/* Reward Pool Preview Footer */}
          <div className="mt-4 pt-3.5 border-t border-[#80536c]/10 flex flex-wrap items-center justify-center gap-2 text-xs text-[#957e9c]">
            <span className="inline-flex items-center gap-1 font-medium text-[#80536c]">
              <Gift className="w-3.5 h-3.5 text-[#e469a4]" aria-hidden="true" />
              <span>ลุ้นรับรางวัล:</span>
            </span>
            {rewards.map((rw) => (
              <span
                key={rw.id}
                className="rounded-lg bg-white/75 px-2.5 py-1 text-[#80536c] border border-white/90"
              >
                {rw.title}
              </span>
            ))}
          </div>
        </div>

        {/* Secondary Back Home button */}
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onRestartHome}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-white/80 px-6 text-sm font-medium text-[#80536c] border border-white shadow-sm hover:bg-white cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{homeButtonLabel}</span>
          </button>
        </div>
      </div>

      {/* Victory Random Reward Modal */}
      {hasWon && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reward-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#6d4860]/35 backdrop-blur-sm"
        >
          <div className="animate-modal-in w-full max-w-md rounded-3xl bg-gradient-to-b from-[#fffafe] to-[#fdf0f7] p-6 sm:p-8 text-center text-[#80536c] shadow-[0_28px_70px_-14px_rgba(128,83,108,0.45)] border-2 border-white">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d85e99] mb-2">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>เคลียร์ครบ {TOTAL_CELLS} ช่องใน {moves} ครั้ง</span>
            </div>

            <h2 id="reward-modal-title" className="text-xl sm:text-2xl font-bold text-[#80536c]">
              {rewardHeading}
            </h2>
            <p className="mt-1 text-sm text-[#957e9c]">{rewardSubtitle}</p>

            <div className="my-6 flex flex-col items-center justify-center rounded-2xl bg-white/90 p-5 border border-[#f5d5e6] shadow-sm min-h-[168px]">
              {isSpinningReward && displayedSpinReward ? (
                <>
                  <div className="animate-bounce">
                    <RewardBadgeArtwork icon={displayedSpinReward.icon} className="w-16 h-16" />
                  </div>
                  <p className="mt-3 text-base font-semibold text-[#80536c]">
                    กำลังสุ่มรางวัล... {displayedSpinReward.title}
                  </p>
                </>
              ) : wonReward ? (
                <>
                  <RewardBadgeArtwork icon={wonReward.icon} className="w-20 h-20" />
                  <h3
                    data-testid="won-reward-title"
                    className="mt-3 text-2xl font-bold text-[#d44d8f]"
                  >
                    {wonReward.title}
                  </h3>
                  {wonReward.description && (
                    <p className="mt-1.5 text-sm text-[#80536c]/85 leading-relaxed">
                      {wonReward.description}
                    </p>
                  )}
                </>
              ) : null}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetGame}
                disabled={isSpinningReward}
                className="inline-flex h-11 w-full sm:w-auto flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f3a7cc] to-[#ea7cb4] px-6 text-sm font-medium text-white shadow-md hover:brightness-105 cursor-pointer disabled:opacity-60"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{replayButtonLabel}</span>
              </button>
              <button
                type="button"
                onClick={onRestartHome}
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-[#80536c] border border-[#ebd3e2] hover:bg-[#fcf6fa] cursor-pointer"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>{homeButtonLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
