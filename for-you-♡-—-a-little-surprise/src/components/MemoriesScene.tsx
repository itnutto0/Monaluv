import React, { useState } from 'react';
import { ArrowRight, Cake, Calendar, Gift, Home, Infinity as InfinityIcon, MapPin, Star } from 'lucide-react';
import type { MemoryItem } from '../data/surpriseConfig';
import { sanitizeImageUrl } from '../utils/surpriseLogic';
import { SakuraCornerBranch, SoftHeart, SunsetCoupleArtwork } from './RomanticIllustrations';

interface MemoriesSceneProps {
  heading: string;
  subtitle: string;
  homeButtonLabel: string;
  playGameLabel: string;
  polaroidCaption: string;
  couplePhotoUrl?: string;
  couplePhotoAlt: string;
  cards: MemoryItem[];
  onPlayGame: () => void;
  onRestart: () => void;
}

function renderCardIcon(icon: MemoryItem['icon']) {
  const props = { className: 'w-5 h-5 text-[#df72a7]', 'aria-hidden': true as const };
  switch (icon) {
    case 'calendar':
      return <Calendar {...props} />;
    case 'map-pin':
      return <MapPin {...props} />;
    case 'cake':
      return <Cake {...props} />;
    case 'star':
      return <Star {...props} />;
    case 'infinity':
      return <InfinityIcon {...props} />;
  }
}

export function MemoriesScene({
  heading,
  subtitle,
  homeButtonLabel,
  playGameLabel,
  polaroidCaption,
  couplePhotoUrl,
  couplePhotoAlt,
  cards,
  onPlayGame,
  onRestart,
}: MemoriesSceneProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safePhotoUrl = sanitizeImageUrl(couplePhotoUrl);
  const firstRow = cards.slice(0, 3);
  const restCards = cards.slice(3);

  return (
    <section
      data-scene="memories"
      className="animate-scene-in relative z-10 min-h-[calc(100dvh-76px)] flex flex-col justify-center px-4 pb-10 pt-2 sm:px-6 lg:px-8"
    >
      {/* Decorative sakura branches */}
      <SakuraCornerBranch position="bottom-left" />
      <SakuraCornerBranch position="bottom-right" />

      <div className="relative z-10 w-full max-w-5xl mx-auto">
        {/* Heading & Subtitle */}
        <div className="text-center mb-7 sm:mb-9">
          <h1 className="inline-flex items-center justify-center gap-2.5 font-script text-4xl sm:text-5xl font-bold text-[#80536c] tracking-wide">
            <SoftHeart className="w-6 h-6 sm:w-7 sm:h-7 text-[#e072a8] shrink-0" />
            <span>{heading.replace(/\s*♡\s*$/u, '')}</span>
            <SoftHeart className="w-6 h-6 sm:w-7 sm:h-7 text-[#e072a8] shrink-0" />
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#80536c]/85 font-normal">
            {subtitle}
          </p>
        </div>

        {/* Balanced 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left: Dynamic Memory Cards Grid */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {firstRow.map((card, index) => (
                <article
                  key={card.id}
                  style={{ '--card-delay': `${index * 75}ms` } as React.CSSProperties}
                  className="animate-card-in glass-card rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8d9ea]/75">
                    {renderCardIcon(card.icon)}
                  </div>
                  <h2 className="text-xs font-medium text-[#957e9c]">{card.title}</h2>
                  <p className="mt-1 text-sm sm:text-[15px] font-semibold text-[#80536c]">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-[#957e9c] leading-relaxed">{card.detail}</p>
                </article>
              ))}
            </div>

            {restCards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {restCards.map((card, index) => (
                  <article
                    key={card.id}
                    style={{ '--card-delay': `${(index + 3) * 75}ms` } as React.CSSProperties}
                    className="animate-card-in glass-card rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7ddfc]/75">
                      {renderCardIcon(card.icon)}
                    </div>
                    <h2 className="text-xs font-medium text-[#957e9c]">{card.title}</h2>
                    <p className="mt-1 text-sm sm:text-[15px] font-semibold text-[#80536c]">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-[#957e9c] leading-relaxed">{card.detail}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right: Tilted Polaroid Couple Card */}
          <div
            className="lg:col-span-5 flex justify-center animate-card-in"
            style={{ '--card-delay': '180ms' } as React.CSSProperties}
          >
            <figure className="w-full max-w-[320px] rotate-2 rounded-xl bg-white p-3.5 pb-6 shadow-[0_20px_45px_-14px_rgba(128,83,108,0.28)] border border-[#f8d9ea] transition-transform duration-300 hover:rotate-0">
              <div className="aspect-[4/4.2] w-full overflow-hidden rounded-lg bg-[#f8d9ea]/40">
                {safePhotoUrl && !imgFailed ? (
                  <img
                    src={safePhotoUrl}
                    alt={couplePhotoAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <SunsetCoupleArtwork className="w-full h-full" />
                )}
              </div>
              <figcaption className="mt-4 flex items-center justify-center gap-1.5 text-center font-script text-2xl sm:text-[26px] font-semibold text-[#80536c]">
                <span>{polaroidCaption.replace(/\s*♡\s*$/u, '')}</span>
                <SoftHeart className="w-5 h-5 text-[#e072a8] shrink-0" />
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Bottom Actions: Play Final Reward Game or Restart */}
        <div className="mt-8 sm:mt-9 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-3.5">
          <button
            type="button"
            onClick={onPlayGame}
            className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f3a7cc] to-[#ea7cb4] px-7 text-sm sm:text-base font-medium text-white shadow-[0_12px_26px_-8px_rgba(234,124,180,0.7)] transition hover:brightness-105 hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80536c]"
          >
            <Gift className="w-4 h-4" aria-hidden="true" />
            <span>{playGameLabel.replace(/\s*→\s*$/u, '')}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white/80 px-6 text-sm sm:text-base font-medium text-[#80536c] border border-white shadow-sm transition hover:bg-white cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80536c]"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{homeButtonLabel}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
