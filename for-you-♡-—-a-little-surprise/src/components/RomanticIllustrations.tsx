import React from 'react';

export function SakuraBlossomSvg({
  className = 'w-12 h-12',
  tone = 'pink',
}: {
  className?: string;
  tone?: 'pink' | 'blush' | 'cream' | 'lavender';
}) {
  const palette = {
    pink: { outer: '#f7a8ce', inner: '#ffd7ea', center: '#f284b6' },
    blush: { outer: '#fbc6df', inner: '#ffeaf3', center: '#f3a7cc' },
    cream: { outer: '#ffe6eb', inner: '#fff7f8', center: '#f7b2cd' },
    lavender: { outer: '#e2cdf9', inner: '#f4ebff', center: '#c9b0d9' },
  }[tone];

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`sakura-${tone}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.inner} />
          <stop offset="75%" stopColor={palette.outer} />
          <stop offset="100%" stopColor={palette.center} />
        </radialGradient>
      </defs>
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 50 50)`}>
          <path
            d="M50 48 C37 32, 35 12, 46 8 C49 7, 50 13, 50 13 C50 13, 51 7, 54 8 C65 12, 63 32, 50 48 Z"
            fill={`url(#sakura-${tone})`}
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="1.2"
          />
        </g>
      ))}
      <circle cx="50" cy="50" r="8" fill="#ffe79e" opacity="0.95" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="50"
          y1="50"
          x2={50 + Math.cos((deg * Math.PI) / 180) * 14}
          y2={50 + Math.sin((deg * Math.PI) / 180) * 14}
          stroke="#fff6cc"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export function EnvelopeIllustration({ isOpening }: { isOpening: boolean }) {
  return (
    <div className="relative flex items-center justify-center w-60 h-44 sm:w-72 sm:h-52">
      {/* Glowing orbit halo ring */}
      <div
        className="pointer-events-none absolute -inset-7 rounded-[100%] border border-white/45 animate-orbit-glow"
        style={{
          transform: 'rotate(-8deg)',
          boxShadow: '0 0 36px rgba(255, 214, 236, 0.55), inset 0 0 24px rgba(255, 255, 255, 0.25)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -inset-3 rounded-full bg-pink-200/35 blur-2xl"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 280 190"
        className="relative w-full h-full drop-shadow-[0_18px_36px_rgba(128,83,108,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="envBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff3f8" />
            <stop offset="55%" stopColor="#fde0ee" />
            <stop offset="100%" stopColor="#f5c3dc" />
          </linearGradient>
          <linearGradient id="envFlap" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#fbd5e7" />
          </linearGradient>
          <linearGradient id="envInner" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f2b8d5" />
            <stop offset="100%" stopColor="#e89ec5" />
          </linearGradient>
          <linearGradient id="heartSeal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff9bc9" />
            <stop offset="55%" stopColor="#f166a6" />
            <stop offset="100%" stopColor="#d9498d" />
          </linearGradient>
        </defs>

        {/* Inner envelope pocket shadow */}
        <rect x="16" y="28" width="248" height="148" rx="18" fill="url(#envInner)" />

        {/* Subtle letter card peeking slightly when opening */}
        <g
          style={{
            transform: isOpening ? 'translateY(-18px)' : 'translateY(0px)',
            transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <rect x="34" y="40" width="212" height="115" rx="12" fill="#fffaf7" stroke="#f7d3e3" strokeWidth="1.5" />
          <path d="M128 66 C128 61, 134 58, 139 63 C144 58, 150 61, 150 66 C150 73, 139 80, 139 80 C139 80, 128 73, 128 66 Z" fill="#f3a7cc" />
        </g>

        {/* Envelope front body & side folds */}
        <path
          d="M16 46 L140 120 L264 46 L264 158 C264 168 256 176 246 176 L34 176 C24 176 16 168 16 158 Z"
          fill="url(#envBody)"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.8"
        />
        <path d="M16 164 L108 102" stroke="rgba(218, 152, 184, 0.45)" strokeWidth="1.4" />
        <path d="M264 164 L172 102" stroke="rgba(218, 152, 184, 0.45)" strokeWidth="1.4" />

        {/* Top Flap */}
        <g
          style={{
            transformOrigin: '140px 28px',
            transform: isOpening ? 'rotateX(165deg)' : 'rotateX(0deg)',
            transition: 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M18 38 C20 31 26 28 34 28 L246 28 C254 28 260 31 262 38 L149 114 C143 118 137 118 131 114 Z"
            fill="url(#envFlap)"
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="1.8"
          />

          {/* Heart Wax Seal */}
          <g transform="translate(140, 108)">
            <circle cx="0" cy="0" r="22" fill="rgba(241, 102, 166, 0.22)" />
            <path
              d="M0 16 C-2 14.5 -19 4 -19 -6.5 C-19 -13.5 -13.5 -18.5 -7 -18.5 C-3 -18.5 0 -16 0 -13 C0 -16 3 -18.5 7 -18.5 C13.5 -18.5 19 -13.5 19 -6.5 C19 4 2 14.5 0 16 Z"
              fill="url(#heartSeal)"
              stroke="#ffd4e8"
              strokeWidth="1.6"
            />
            <path
              d="M-11 -9 C-9 -13 -5 -14 -3 -12"
              fill="none"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}

export function CassetteIllustration({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative mx-auto w-[252px] sm:w-76 md:w-80 select-none">
      {/* Decorative sakura blossoms around cassette */}
      <SakuraBlossomSvg className="absolute -left-5 -bottom-3 w-14 h-14 z-10 drop-shadow-sm" tone="pink" />
      <SakuraBlossomSvg className="absolute left-4 bottom-8 w-8 h-8 z-10 opacity-90" tone="cream" />
      <SakuraBlossomSvg className="absolute -right-5 -bottom-2 w-14 h-14 z-10 drop-shadow-sm" tone="blush" />
      <SakuraBlossomSvg className="absolute right-4 top-2 w-9 h-9 z-10 opacity-90" tone="lavender" />

      <svg
        viewBox="0 0 320 205"
        className="w-full h-auto drop-shadow-[0_18px_32px_rgba(128,83,108,0.22)]"
        style={{ transform: 'rotate(-2deg)' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cassetteBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde3f1" />
            <stop offset="50%" stopColor="#f4cbe5" />
            <stop offset="100%" stopColor="#dec8f7" />
          </linearGradient>
          <linearGradient id="cassetteLabel" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fff7fb" />
            <stop offset="50%" stopColor="#ffeef6" />
            <stop offset="100%" stopColor="#f5ecff" />
          </linearGradient>
        </defs>

        {/* Outer shell */}
        <rect x="12" y="14" width="296" height="176" rx="18" fill="url(#cassetteBody)" stroke="#ffffff" strokeWidth="2.5" />
        {/* Corner screws */}
        {[
          [26, 28],
          [294, 28],
          [26, 176],
          [294, 176],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="4.5" fill="#d9b7d4" stroke="#ffffff" strokeWidth="1" />
        ))}

        {/* Inner label sticker */}
        <rect x="30" y="30" width="260" height="114" rx="12" fill="url(#cassetteLabel)" stroke="#f2cde2" strokeWidth="1.5" />
        <rect x="30" y="45" width="260" height="10" fill="#f7c8e0" opacity="0.55" />

        {/* Little heart sticker at top */}
        <path
          d="M160 44 C159 43 153 39 153 35.5 C153 33 155 31 157.3 31 C158.7 31 159.7 31.8 160 32.8 C160.3 31.8 161.3 31 162.7 31 C165 31 167 33 167 35.5 C167 39 161 43 160 44 Z"
          fill="#f178b0"
        />

        {/* Tape window */}
        <rect x="64" y="64" width="192" height="60" rx="30" fill="#8b6b8e" stroke="#e4c6de" strokeWidth="2.5" />
        <rect x="124" y="76" width="72" height="36" rx="6" fill="#6f5373" />
        {/* Tape ribbon inside */}
        <line x1="128" y1="90" x2="192" y2="90" stroke="#c8a8c9" strokeWidth="2" opacity="0.65" />

        {/* Left Spinning Reel */}
        <g transform="translate(96, 94)">
          <g className={isPlaying ? 'animate-spin-reel' : ''}>
            <circle cx="0" cy="0" r="20" fill="#fff7fb" stroke="#d5b3d8" strokeWidth="2" />
            <circle cx="0" cy="0" r="9" fill="#8b6b8e" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <rect
                key={deg}
                x="-2"
                y="-17"
                width="4"
                height="7"
                rx="1.5"
                fill="#c9a5cd"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        </g>

        {/* Right Spinning Reel */}
        <g transform="translate(224, 94)">
          <g className={isPlaying ? 'animate-spin-reel' : ''}>
            <circle cx="0" cy="0" r="20" fill="#fff7fb" stroke="#d5b3d8" strokeWidth="2" />
            <circle cx="0" cy="0" r="9" fill="#8b6b8e" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <rect
                key={deg}
                x="-2"
                y="-17"
                width="4"
                height="7"
                rx="1.5"
                fill="#c9a5cd"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        </g>

        {/* Bottom cassette trapezoid */}
        <path
          d="M72 190 L88 156 L232 156 L248 190 Z"
          fill="#e7c6e4"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
        <circle cx="110" cy="174" r="5" fill="#957e9c" />
        <circle cx="210" cy="174" r="5" fill="#957e9c" />
        <rect x="148" y="168" width="24" height="10" rx="4" fill="#957e9c" />
      </svg>
    </div>
  );
}

export function BouquetIllustration({ tagText = 'For You ♡' }: { tagText?: string }) {
  return (
    <div className="relative flex items-center justify-center w-48 sm:w-56 mx-auto select-none">
      <svg viewBox="0 0 220 280" className="w-full h-auto drop-shadow-[0_14px_26px_rgba(128,83,108,0.2)]" aria-hidden="true">
        <defs>
          <linearGradient id="wrapPaper" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7fa" />
            <stop offset="55%" stopColor="#fde0ee" />
            <stop offset="100%" stopColor="#f5c0da" />
          </linearGradient>
          <linearGradient id="ribbonPink" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f89ac8" />
            <stop offset="100%" stopColor="#df6ca5" />
          </linearGradient>
        </defs>

        {/* Back wrapping paper */}
        <path d="M34 115 L110 262 L186 115 C165 86 55 86 34 115 Z" fill="#f9d5e6" stroke="#ffffff" strokeWidth="2" />

        {/* Foliage leaves */}
        <ellipse cx="62" cy="86" rx="22" ry="11" transform="rotate(-35 62 86)" fill="#b9dfc7" />
        <ellipse cx="158" cy="86" rx="22" ry="11" transform="rotate(35 158 86)" fill="#b9dfc7" />
        <ellipse cx="110" cy="54" rx="14" ry="24" fill="#a8d5ba" />

        {/* Rose & Sakura clusters */}
        {[
          { cx: 74, cy: 90, r: 24, c1: '#ffd4e7', c2: '#f398c4' },
          { cx: 146, cy: 90, r: 24, c1: '#ffd4e7', c2: '#f398c4' },
          { cx: 110, cy: 70, r: 27, c1: '#ffe6f1', c2: '#f5a5cd' },
          { cx: 90, cy: 112, r: 22, c1: '#fff0f6', c2: '#f7b6d6' },
          { cx: 132, cy: 112, r: 22, c1: '#ffe2ef', c2: '#f39ec7' },
          { cx: 110, cy: 100, r: 25, c1: '#ffd9eb', c2: '#ef86ba' },
        ].map((rose, i) => (
          <g key={i}>
            <circle cx={rose.cx} cy={rose.cy} r={rose.r} fill={rose.c1} stroke="#fff" strokeWidth="1.2" />
            <circle cx={rose.cx} cy={rose.cy} r={rose.r * 0.66} fill={rose.c2} opacity="0.65" />
            <path
              d={`M ${rose.cx - 8} ${rose.cy} Q ${rose.cx} ${rose.cy - 9} ${rose.cx + 8} ${rose.cy} Q ${rose.cx} ${rose.cy + 7} ${rose.cx - 5} ${rose.cy + 1}`}
              fill="none"
              stroke="#fff7fb"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Small accent blossoms */}
        <circle cx="52" cy="110" r="6" fill="#fff8fb" />
        <circle cx="168" cy="108" r="6" fill="#fff8fb" />
        <circle cx="80" cy="64" r="5" fill="#fff8fb" />
        <circle cx="142" cy="64" r="5" fill="#fff8fb" />

        {/* Front cone wrap */}
        <path
          d="M42 126 Q110 156 178 126 L116 262 Q110 270 104 262 Z"
          fill="url(#wrapPaper)"
          stroke="#ffffff"
          strokeWidth="2"
        />

        {/* Satin ribbon & bow */}
        <path d="M84 190 Q110 176 136 190 L132 204 Q110 192 88 204 Z" fill="url(#ribbonPink)" />
        <path d="M110 190 C84 166 64 184 88 198 Z" fill="url(#ribbonPink)" stroke="#ffd8ea" strokeWidth="1" />
        <path d="M110 190 C136 166 156 184 132 198 Z" fill="url(#ribbonPink)" stroke="#ffd8ea" strokeWidth="1" />
        <path d="M104 195 L82 248 L96 244 L108 200 Z" fill="url(#ribbonPink)" />
        <path d="M116 195 L138 248 L124 244 L112 200 Z" fill="url(#ribbonPink)" />
        <circle cx="110" cy="192" r="8" fill="#ea70ab" stroke="#ffe1ef" strokeWidth="1.5" />

        {/* Gift tag */}
        <g transform="translate(132, 138) rotate(12)">
          <rect x="0" y="0" width="56" height="28" rx="7" fill="#fffaf8" stroke="#f2bfd8" strokeWidth="1.5" />
          <text
            x="28"
            y="18"
            textAnchor="middle"
            fill="#80536c"
            fontSize="10"
            fontFamily="Dancing Script, cursive"
            fontWeight="700"
          >
            {tagText}
          </text>
        </g>
      </svg>
    </div>
  );
}

export function SoftHeart({ className = 'w-5 h-5 inline-block' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 3.5 14.8 3.5 8.8C3.5 5.9 5.7 3.8 8.3 3.8C10 3.8 11.4 4.7 12 5.9C12.6 4.7 14 3.8 15.7 3.8C18.3 3.8 20.5 5.9 20.5 8.8C20.5 14.8 12 20.5 12 20.5Z"
        fill="rgba(243, 167, 204, 0.35)"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SunsetCoupleArtwork({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 280" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sunsetSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9d83b5" />
          <stop offset="36%" stopColor="#dfa4c6" />
          <stop offset="70%" stopColor="#ffd1b8" />
          <stop offset="100%" stopColor="#fff0dc" />
        </linearGradient>
        <linearGradient id="sunsetSea" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f4b9cb" />
          <stop offset="48%" stopColor="#ba8db2" />
          <stop offset="100%" stopColor="#654b6e" />
        </linearGradient>
        <radialGradient id="sunsetSun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffdf5" />
          <stop offset="45%" stopColor="#ffdfb9" />
          <stop offset="100%" stopColor="rgba(255, 198, 175, 0)" />
        </radialGradient>
      </defs>

      {/* Sky */}
      <rect width="400" height="175" fill="url(#sunsetSky)" />

      {/* Soft clouds */}
      <ellipse cx="92" cy="54" rx="64" ry="12" fill="rgba(255,244,248,0.36)" />
      <ellipse cx="308" cy="68" rx="72" ry="13" fill="rgba(255,240,235,0.32)" />
      <ellipse cx="218" cy="40" rx="44" ry="8" fill="rgba(255,246,250,0.28)" />

      {/* Glowing Sun */}
      <circle cx="200" cy="150" r="66" fill="url(#sunsetSun)" />
      <circle cx="200" cy="154" r="21" fill="#fff8eb" opacity="0.95" />

      {/* Horizon & Ocean */}
      <rect y="168" width="400" height="112" fill="url(#sunsetSea)" />
      {/* Sun reflection shimmer on water */}
      <ellipse cx="200" cy="179" rx="36" ry="4.5" fill="#ffe9d2" opacity="0.7" />
      <ellipse cx="200" cy="192" rx="24" ry="3.5" fill="#ffe9d2" opacity="0.52" />
      <ellipse cx="200" cy="206" rx="15" ry="2.8" fill="#ffe9d2" opacity="0.38" />

      {/* Foreground Beach Silhouette */}
      <path d="M0 246 Q115 224 225 236 Q325 246 400 230 L400 280 L0 280 Z" fill="#463349" />

      {/* Romantic Couple sitting closely side-by-side */}
      <g fill="#332236">
        {/* Left person (soft wavy hair & shoulder resting close) */}
        <path d="M167 183 C167 174 182 174 185 182 C187 188 186 196 184 201 C190 205 195 215 196 244 L154 244 C155 218 161 206 167 201 C164 195 164 188 167 183 Z" />
        {/* Hair flow */}
        <path d="M166 182 C160 190 158 201 161 212 C165 208 168 202 170 195 Z" />

        {/* Right person leaning gently toward partner */}
        <path d="M206 179 C207 171 221 171 223 179 C225 186 222 193 219 197 C227 202 234 214 236 244 L194 244 C194 216 199 203 205 198 C203 193 204 185 206 179 Z" />

        {/* Arm draped gently across */}
        <path d="M202 212 Q192 215 184 212" stroke="#332236" strokeWidth="6" strokeLinecap="round" fill="none" />
      </g>

      {/* Subtle warm rim highlight on couple & tiny floating heart */}
      <path
        d="M196 158 C195 157 190 153 190 149.8 C190 147.8 191.8 146.3 193.8 146.3 C195 146.3 195.8 147 196 147.8 C196.2 147 197 146.3 198.2 146.3 C200.2 146.3 202 147.8 202 149.8 C202 153 197 157 196 158 Z"
        fill="#fff2f7"
        opacity="0.88"
      />
    </svg>
  );
}

export function SakuraCornerBranch({ position }: { position: 'top-left' | 'bottom-right' | 'bottom-left' }) {
  const posClasses = {
    'top-left': 'top-0 left-0',
    'bottom-right': 'bottom-0 right-0 rotate-180',
    'bottom-left': 'bottom-0 left-0 -scale-y-100',
  }[position];

  return (
    <div className={`pointer-events-none absolute ${posClasses} w-44 h-44 sm:w-64 sm:h-64 opacity-85 z-0`} aria-hidden="true">
      <svg viewBox="0 0 240 240" className="w-full h-full">
        <path
          d="M-10 20 Q60 35 110 85 Q145 120 185 130"
          fill="none"
          stroke="#b8899f"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M62 45 Q85 20 120 18" fill="none" stroke="#b8899f" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M108 84 Q102 120 122 148" fill="none" stroke="#b8899f" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <SakuraBlossomSvg className="absolute top-3 left-4 w-14 h-14" tone="pink" />
      <SakuraBlossomSvg className="absolute top-1 left-20 w-10 h-10" tone="cream" />
      <SakuraBlossomSvg className="absolute top-14 left-16 w-12 h-12" tone="blush" />
      <SakuraBlossomSvg className="absolute top-24 left-6 w-9 h-9" tone="pink" />
      <SakuraBlossomSvg className="absolute top-24 left-32 w-10 h-10" tone="cream" />
    </div>
  );
}
