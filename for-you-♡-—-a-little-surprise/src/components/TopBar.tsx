import React from 'react';
import { Home, Music, Settings, VolumeX } from 'lucide-react';
import type { SceneId } from '../utils/surpriseLogic';

interface TopBarProps {
  brandLabel: string;
  scene: SceneId;
  isAdminOpen: boolean;
  isAmbientPlaying: boolean;
  onToggleAmbient: () => void;
  onGoHome: () => void;
  onToggleAdmin: () => void;
}

export function TopBar({
  brandLabel,
  scene,
  isAdminOpen,
  isAmbientPlaying,
  onToggleAmbient,
  onGoHome,
  onToggleAdmin,
}: TopBarProps) {
  const isDarkSky = !isAdminOpen && (scene === 'envelope' || scene === 'bloom');

  return (
    <header className="relative z-30 flex items-center justify-between gap-2 px-4 py-3.5 sm:px-6 sm:py-4 lg:px-8 lg:py-5">
      <div
        className={`flex items-center gap-1.5 sm:gap-2 min-w-0 text-sm sm:text-base font-medium tracking-wide transition-colors duration-500 ${
          isDarkSky ? 'text-white/95 drop-shadow-sm' : 'text-[#80536c]'
        }`}
      >
        <span className="text-[#f38ebb] shrink-0" aria-hidden="true">
          ♥
        </span>
        <span className="truncate max-w-[140px] sm:max-w-xs">{brandLabel}</span>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {(scene !== 'envelope' || isAdminOpen) && (
          <button
            type="button"
            onClick={onGoHome}
            aria-label="กลับหน้าแรก"
            title="กลับหน้าแรก"
            className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/75 text-[#80536c] shadow-sm backdrop-blur-md border border-white/80 transition hover:bg-white hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3a7cc] cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleAmbient}
          aria-pressed={isAmbientPlaying}
          aria-label={isAmbientPlaying ? 'ปิดเสียงเพลงคลอเบาๆ' : 'เปิดเสียงเพลงคลอเบาๆ'}
          title={isAmbientPlaying ? 'ปิดเสียงเพลงคลอ' : 'เปิดเสียงเพลงคลอ'}
          className={`inline-flex h-10 sm:h-11 items-center justify-center gap-2 rounded-full px-3 sm:px-3.5 text-xs sm:text-sm font-medium backdrop-blur-md transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3a7cc] cursor-pointer ${
            isDarkSky
              ? 'bg-white/20 text-white border border-white/35 hover:bg-white/30'
              : 'bg-white/80 text-[#80536c] border border-white/90 shadow-sm hover:bg-white'
          }`}
        >
          {isAmbientPlaying ? (
            <Music className="w-4 h-4 text-[#e771a8] animate-pulse" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 opacity-80" aria-hidden="true" />
          )}
          <span className="hidden md:inline whitespace-nowrap">
            {isAmbientPlaying ? 'เพลงกำลังเล่น' : 'เปิดเสียงเพลง'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleAdmin}
          aria-pressed={isAdminOpen}
          aria-label="ระบบหลังบ้าน"
          title="ระบบหลังบ้าน (แก้ไขข้อมูล)"
          className={`inline-flex h-10 sm:h-11 items-center justify-center gap-1.5 rounded-full px-3 sm:px-3.5 text-xs sm:text-sm font-medium backdrop-blur-md transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3a7cc] cursor-pointer ${
            isAdminOpen
              ? 'bg-[#80536c] text-white shadow-sm'
              : isDarkSky
                ? 'bg-white/20 text-white border border-white/35 hover:bg-white/30'
                : 'bg-white/80 text-[#80536c] border border-white/90 shadow-sm hover:bg-white'
          }`}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
          <span className="hidden md:inline whitespace-nowrap">หลังบ้าน</span>
        </button>
      </div>
    </header>
  );
}
