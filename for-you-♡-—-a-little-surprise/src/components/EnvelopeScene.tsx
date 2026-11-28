import React, { useState } from 'react';
import { ChevronsDown } from 'lucide-react';
import { EnvelopeIllustration } from './RomanticIllustrations';

interface EnvelopeSceneProps {
  heading: string;
  prompt: string;
  sealText: string;
  onOpen: () => void;
}

export function EnvelopeScene({ heading, prompt, sealText, onOpen }: EnvelopeSceneProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenClick = () => {
    if (isOpening) return;
    setIsOpening(true);
    window.setTimeout(() => {
      onOpen();
    }, 780);
  };

  return (
    <section
      data-scene="envelope"
      className="animate-scene-in relative z-10 flex min-h-[calc(100dvh-76px)] flex-col items-center justify-center px-5 pb-10 sm:px-6 text-center"
    >
      <div className="max-w-xl mx-auto flex flex-col items-center">
        <h1 className="font-script text-4xl sm:text-5xl md:text-6xl font-bold text-white drop-shadow-[0_4px_18px_rgba(128,83,108,0.35)] tracking-wide text-balance">
          {heading}
        </h1>

        {/* Delicate heart line flourish matching mockup */}
        <div className="mt-3 mb-4 flex items-center justify-center gap-3 w-52 text-white/85" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/80" />
          <span className="text-sm">♡</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/80" />
        </div>

        <p className="text-base sm:text-lg font-normal text-white/95 drop-shadow-sm mb-8">
          {prompt}
        </p>

        {/* Interactive Envelope Button */}
        <button
          type="button"
          onClick={handleOpenClick}
          disabled={isOpening}
          aria-label={sealText}
          className="group relative rounded-3xl p-4 transition-transform duration-300 hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white cursor-pointer disabled:cursor-default"
        >
          <div className="animate-float-gentle">
            <EnvelopeIllustration isOpening={isOpening} />
          </div>
          <span className="sr-only">{sealText}</span>
        </button>

        <div className="mt-8 flex flex-col items-center gap-1.5 text-white/75" aria-hidden="true">
          <ChevronsDown className="w-5 h-5 animate-bounce" />
        </div>
      </div>
    </section>
  );
}
