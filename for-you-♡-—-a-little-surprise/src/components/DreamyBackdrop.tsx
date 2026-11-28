import React, { useMemo } from 'react';
import { generatePetals, generateSparkles, type SceneId } from '../utils/surpriseLogic';

interface DreamyBackdropProps {
  scene: SceneId;
}

export function DreamyBackdrop({ scene }: DreamyBackdropProps) {
  const petals = useMemo(() => generatePetals(16), []);
  const sparkles = useMemo(() => generateSparkles(18), []);

  const isTwilight = scene === 'envelope' || scene === 'bloom';

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden transition-colors duration-1000"
      style={{
        background: isTwilight
          ? 'radial-gradient(circle at 50% 18%, #6d5f8d 0%, #9b7ea9 38%, #e4b5cf 76%, #fce3ec 100%)'
          : 'radial-gradient(circle at 20% 15%, #efe3fd 0%, #fbe3f0 42%, #fff5ed 85%, #f8d9ea 100%)',
      }}
      aria-hidden="true"
    >
      {/* Soft bokeh glow orbs */}
      <div
        className="absolute -top-24 -left-20 w-96 h-96 rounded-full blur-3xl opacity-45"
        style={{ background: isTwilight ? '#a88fc4' : '#e7ddfc' }}
      />
      <div
        className="absolute bottom-[-6rem] right-[-4rem] w-[28rem] h-[28rem] rounded-full blur-3xl opacity-55"
        style={{ background: isTwilight ? '#f5b8d4' : '#f8d9ea' }}
      />

      {/* Twinkling sparkles */}
      {sparkles.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full animate-sparkle"
          style={
            {
              left: `${s.leftPercent}%`,
              top: `${s.topPercent}%`,
              width: `${s.sizePx}px`,
              height: `${s.sizePx}px`,
              background: 'radial-gradient(circle, #ffffff 0%, rgba(255,255,255,0) 70%)',
              '--sparkle-duration': `${s.durationSec}s`,
              '--sparkle-delay': `${s.delaySec}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Falling sakura petals */}
      {petals.map((petal) => {
        const fill =
          petal.variant === 'rose'
            ? '#f59ec8'
            : petal.variant === 'blush'
              ? '#fbd3e6'
              : '#fff3f8';
        return (
          <svg
            key={petal.id}
            viewBox="0 0 24 24"
            className="absolute top-0 animate-petal opacity-80"
            style={
              {
                left: `${petal.leftPercent}%`,
                width: `${petal.sizePx}px`,
                height: `${petal.sizePx}px`,
                '--petal-duration': `${petal.durationSec}s`,
                '--petal-delay': `${petal.delaySec}s`,
                '--drift-x': `${petal.driftX}px`,
                '--drift-rot': `${petal.driftRot}deg`,
              } as React.CSSProperties
            }
          >
            <path
              d="M12 2 C6 7, 5 16, 12 22 C19 16, 18 7, 12 2 Z"
              fill={fill}
            />
          </svg>
        );
      })}
    </div>
  );
}
