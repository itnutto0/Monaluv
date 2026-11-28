import React, { useEffect, useMemo, useRef } from 'react';
import { generateBloomFlowers } from '../utils/surpriseLogic';
import { SakuraBlossomSvg } from './RomanticIllustrations';

interface BloomTransitionProps {
  onComplete: () => void;
}

export function BloomTransition({ onComplete }: BloomTransitionProps) {
  const flowers = useMemo(() => generateBloomFlowers(), []);
  const completedRef = useRef(false);

  useEffect(() => {
    if (completedRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? 650 : 2450;

    const timer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, duration);

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <section
      data-scene="bloom"
      aria-label="ดอกซากุระกำลังเบ่งบาน"
      className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden pointer-events-none"
    >
      {/* Warm luminous sakura glow at center */}
      <div
        className="animate-bloom-glow absolute w-[34rem] h-[34rem] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,245,250,0.98) 0%, rgba(248,195,222,0.85) 55%, rgba(231,221,252,0) 100%)',
        }}
      />

      {/* Concentric sakura flower rings */}
      <div className="relative w-full h-full flex items-center justify-center">
        {flowers.map((f) => {
          const rad = (f.angleDeg * Math.PI) / 180;
          const x = Math.cos(rad) * f.radiusPercent;
          const y = Math.sin(rad) * f.radiusPercent;

          return (
            <div
              key={f.id}
              className="animate-bloom-flower absolute"
              style={
                {
                  '--bloom-x': `${x}vw`,
                  '--bloom-y': `${y}vh`,
                  '--bloom-scale': `${f.scale}`,
                  '--bloom-delay': `${f.delaySec}s`,
                  '--bloom-rot-start': `${f.rotation - 45}deg`,
                  '--bloom-rot-end': `${f.rotation}deg`,
                } as React.CSSProperties
              }
            >
              <SakuraBlossomSvg className="w-16 h-16 sm:w-24 sm:h-24 drop-shadow-md" tone={f.tone} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
