import React from 'react';
import type { CandyKind } from '../utils/candyGameLogic';
import type { GameRewardItem } from '../data/surpriseConfig';

interface CandySpriteProps {
  kind: CandyKind;
  className?: string;
}

/**
 * 5 distinct pastel candy shapes (both silhouette and color are unique for instant readability).
 */
export function CandySprite({ kind, className = 'w-9 h-9 sm:w-10 sm:h-10' }: CandySpriteProps) {
  switch (kind) {
    case 'strawberry-heart':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M32 54 C32 54 10 40 10 23.5 C10 15.5 16.2 10 23.5 10 C27.8 10 30.8 12.2 32 15.2 C33.2 12.2 36.2 10 40.5 10 C47.8 10 54 15.5 54 23.5 C54 40 32 54 32 54 Z"
            fill="#f77cae"
            stroke="#d95389"
            strokeWidth="2.5"
          />
          <path
            d="M19 18.5 C21 15.5 25 15 27.5 17"
            fill="none"
            stroke="#ffe6f1"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="21" cy="24" r="1.8" fill="#ffffff" opacity="0.85" />
        </svg>
      );

    case 'sakura-flower':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M32 30 C25 18 27 8 32 8 C37 8 39 18 32 30 Z"
              fill="#fbc4df"
              stroke="#df78ab"
              strokeWidth="2"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="7" fill="#ffe98f" stroke="#e4b53c" strokeWidth="2" />
          <circle cx="30" cy="30" r="2" fill="#ffffff" opacity="0.85" />
        </svg>
      );

    case 'lavender-star':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M32 9 L38.6 22.8 L53.8 24.9 L42.7 35.6 L45.5 50.8 L32 43.5 L18.5 50.8 L21.3 35.6 L10.2 24.9 L25.4 22.8 Z"
            fill="#b698ec"
            stroke="#8363c3"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M27 25 L31.5 17.5 L34.5 22.5"
            fill="none"
            stroke="#f5efff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="33" r="3" fill="#ffffff" opacity="0.55" />
        </svg>
      );

    case 'peach-ribbon':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect
            x="14"
            y="14"
            width="36"
            height="36"
            rx="11"
            transform="rotate(45 32 32)"
            fill="#ffb68d"
            stroke="#e0814c"
            strokeWidth="2.5"
          />
          <rect
            x="21"
            y="21"
            width="22"
            height="22"
            rx="6"
            transform="rotate(45 32 32)"
            fill="#ffd9bf"
            opacity="0.7"
          />
          <circle cx="29" cy="24" r="2.8" fill="#ffffff" opacity="0.85" />
        </svg>
      );

    case 'mint-clover':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="19" r="10.5" fill="#82dec3" stroke="#47aa8e" strokeWidth="2.2" />
          <circle cx="20" cy="34" r="10.5" fill="#82dec3" stroke="#47aa8e" strokeWidth="2.2" />
          <circle cx="44" cy="34" r="10.5" fill="#82dec3" stroke="#47aa8e" strokeWidth="2.2" />
          <circle cx="32" cy="34" r="7.5" fill="#82dec3" />
          <path
            d="M32 39 Q32 49 36 54"
            fill="none"
            stroke="#47aa8e"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="29" cy="16.5" r="2.6" fill="#e9fff8" />
        </svg>
      );
  }
}

interface RewardIconProps {
  icon: GameRewardItem['icon'];
  className?: string;
}

export function RewardBadgeArtwork({ icon, className = 'w-14 h-14' }: RewardIconProps) {
  switch (icon) {
    case 'kiss':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#fde3ef" stroke="#f3a7cc" strokeWidth="2.5" />
          <path
            d="M17 31 C22 23 28 24 32 28 C36 24 42 23 47 31 C42 40 36 42 32 42 C28 42 22 40 17 31 Z"
            fill="#ef659c"
          />
          <path
            d="M19 31 Q32 34 45 31"
            fill="none"
            stroke="#c83f79"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M46 15 C46 12 50 11 51.5 13.5 C53 11 57 12 57 15 C57 19 51.5 22 51.5 22 C51.5 22 46 19 46 15 Z"
            fill="#f47ab0"
          />
        </svg>
      );

    case 'cheek':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#fff0e5" stroke="#f7b79a" strokeWidth="2.5" />
          <circle cx="32" cy="34" r="16" fill="#ffe1cf" stroke="#e99d7c" strokeWidth="2" />
          <circle cx="22" cy="36" r="4" fill="#ff96b2" opacity="0.7" />
          <circle cx="42" cy="36" r="4" fill="#ff96b2" opacity="0.7" />
          <path d="M24 30 Q26 27 28 30" fill="none" stroke="#80536c" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 30 Q38 27 40 30" fill="none" stroke="#80536c" strokeWidth="2" strokeLinecap="round" />
          <path d="M29 38 Q32 41 35 38" fill="none" stroke="#80536c" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M13 18 C13 15.5 16.5 14.5 18 16.8 C19.5 14.5 23 15.5 23 18 C23 21.5 18 24 18 24 C18 24 13 21.5 13 18 Z"
            fill="#f47ab0"
          />
        </svg>
      );

    case 'hug':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#eee5ff" stroke="#c9b0d9" strokeWidth="2.5" />
          <path
            d="M18 35 C18 26 24 22 32 22 C40 22 46 26 46 35 C46 43 39 48 32 48 C25 48 18 43 18 35 Z"
            fill="#f6a6cd"
            stroke="#d86fa4"
            strokeWidth="2"
          />
          <path
            d="M15 33 C20 38 27 41 32 40 M49 33 C44 38 37 41 32 40"
            fill="none"
            stroke="#80536c"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M27 16 C27 13 30.5 12 32 14.2 C33.5 12 37 13 37 16 C37 19.5 32 22 32 22 C32 22 27 19.5 27 16 Z"
            fill="#ef6aa5"
          />
        </svg>
      );

    case 'gift':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#e6f9f3" stroke="#9be3cd" strokeWidth="2.5" />
          <rect x="18" y="27" width="28" height="21" rx="4" fill="#f8a7cf" stroke="#d96da3" strokeWidth="2" />
          <rect x="15" y="22" width="34" height="7" rx="3" fill="#fbc4df" stroke="#d96da3" strokeWidth="2" />
          <rect x="29.5" y="22" width="5" height="26" fill="#fff2b2" />
          <path d="M32 22 C26 14 20 17 24 22 M32 22 C38 14 44 17 40 22" fill="none" stroke="#e4a93a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'heart':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#fde7f3" stroke="#f3a7cc" strokeWidth="2.5" />
          <path
            d="M32 48 C32 48 16 37 16 25.5 C16 20 20.5 16 25.5 16 C28.5 16 31 17.5 32 20 C33 17.5 35.5 16 38.5 16 C43.5 16 48 20 48 25.5 C48 37 32 48 32 48 Z"
            fill="#ef6fa7"
          />
        </svg>
      );
  }
}
