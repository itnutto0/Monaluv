import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Images, Music, Play } from 'lucide-react';
import { buildYouTubeEmbedUrl, extractYouTubeId } from '../utils/surpriseLogic';
import { CassetteIllustration, SoftHeart, SunsetCoupleArtwork } from './RomanticIllustrations';

interface SongSceneProps {
  heading: string;
  subtitle: string;
  cassetteTitle: string;
  cassetteArtist: string;
  youtubeUrlOrId: string;
  videoTitle: string;
  note: string;
  openVideoLabel: string;
  nextButtonLabel: string;
  isCassetteSpinning: boolean;
  onToggleCassetteSpin: () => void;
  onOpenModal: () => void;
  onNextScene: () => void;
}

export function SongScene({
  heading,
  subtitle,
  cassetteTitle,
  cassetteArtist,
  youtubeUrlOrId,
  videoTitle,
  note,
  openVideoLabel,
  nextButtonLabel,
  isCassetteSpinning,
  onToggleCassetteSpin,
  onOpenModal,
  onNextScene,
}: SongSceneProps) {
  const [useEmbed, setUseEmbed] = useState(true);
  const embedUrl = buildYouTubeEmbedUrl(youtubeUrlOrId);
  const videoId = extractYouTubeId(youtubeUrlOrId);
  const watchUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : 'https://www.youtube.com';
  const cleanHeading = heading.replace(/\s*♡\s*$/u, '');

  return (
    <section
      data-scene="song"
      className="animate-scene-in relative z-10 flex min-h-[calc(100dvh-76px)] flex-col items-center justify-center px-4 pb-8 pt-1 sm:px-6 lg:px-8"
    >
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* Title & Subtitle */}
        <h1 className="inline-flex items-center justify-center gap-2.5 font-script text-4xl sm:text-5xl lg:text-6xl font-bold text-[#80536c] tracking-wide text-balance">
          <span>{cleanHeading}</span>
          <SoftHeart className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-[#d974a6] shrink-0" />
        </h1>
        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm md:text-base text-[#957e9c] font-normal">
          {subtitle}
        </p>

        {/* Cassette Tape + YouTube Clip Box */}
        <div className="mt-5 sm:mt-6 w-full grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 items-center">
          {/* Left: Cute Cassette Tape Kept Intact */}
          <div className="md:col-span-5 flex flex-col items-center">
            <button
              type="button"
              onClick={onToggleCassetteSpin}
              aria-pressed={isCassetteSpinning}
              aria-label={isCassetteSpinning ? 'หยุดหมุนเทปคาสเซ็ท' : 'หมุนเทปคาสเซ็ทและเล่นเสียงคลอ'}
              className="group rounded-3xl p-2 transition-transform hover:scale-[1.02] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3a7cc]"
            >
              <CassetteIllustration isPlaying={isCassetteSpinning} />
            </button>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-[#80536c]">
              <span className="font-medium">{cassetteTitle}</span>
              <span className="text-[#c9b0d9]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#957e9c]">{cassetteArtist}</span>
            </div>
          </div>

          {/* Right: YouTube Video Clip Box */}
          <div className="md:col-span-7 flex flex-col gap-2.5">
            <div className="glass-card rounded-3xl p-2.5 sm:p-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#3c2b3d] shadow-inner border border-white/70">
                {embedUrl && useEmbed ? (
                  <iframe
                    src={embedUrl}
                    title={videoTitle}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="relative w-full h-full">
                    <SunsetCoupleArtwork className="w-full h-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/30 flex flex-col justify-between p-4 text-white text-left">
                      <div className="text-xs sm:text-sm font-medium drop-shadow">{videoTitle}</div>
                      <div className="flex items-center justify-center">
                        <a
                          href={watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#e63946]/95 px-5 text-sm font-medium text-white shadow-lg hover:bg-[#e63946] transition"
                        >
                          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                          <span>เปิดดูบน YouTube</span>
                        </a>
                      </div>
                      <div className="text-[11px] text-white/85">
                        หากคลิปไม่สามารถเล่นในกรอบนี้ได้ กดเปิดดูบน YouTube ได้เลยนะ ♡
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-2 px-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#957e9c]">
                <span className="font-medium text-[#80536c] truncate max-w-[220px] sm:max-w-xs">
                  {videoTitle}
                </span>
                <div className="flex items-center gap-3">
                  {embedUrl && (
                    <button
                      type="button"
                      onClick={() => setUseEmbed((prev) => !prev)}
                      className="underline decoration-dotted hover:text-[#80536c] cursor-pointer"
                    >
                      {useEmbed ? 'โหมดพรีวิว' : 'เล่นผ่าน YouTube'}
                    </button>
                  )}
                  <a
                    href={watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#80536c] transition"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Warm Note Glassmorphism Card */}
        {note && (
          <div className="mt-5 w-full max-w-2xl glass-card rounded-2xl p-4 sm:p-5 text-left flex items-start gap-3.5">
            <div className="shrink-0 mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#f8d9ea]/70 text-[#80536c]">
              <Music className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#80536c] font-normal">
              {note}
            </p>
          </div>
        )}

        {/* Primary CTA Row */}
        <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 w-full max-w-xl">
          <button
            type="button"
            onClick={onOpenModal}
            className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white/85 px-5 text-sm font-medium text-[#80536c] border border-white shadow-sm backdrop-blur-md transition hover:bg-white hover:scale-[1.02] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3a7cc]"
          >
            <Images className="w-4 h-4 text-[#e070a8]" aria-hidden="true" />
            <span>{openVideoLabel}</span>
          </button>

          <button
            type="button"
            onClick={onNextScene}
            className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f3a7cc] to-[#ea7cb4] px-6 text-sm font-medium text-white shadow-[0_10px_22px_-6px_rgba(234,124,180,0.65)] transition hover:brightness-105 hover:scale-[1.02] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80536c]"
          >
            <span>{nextButtonLabel.replace(/\s*→\s*$/u, '')}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
