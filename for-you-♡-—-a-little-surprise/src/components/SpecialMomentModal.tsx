import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CouplePhotoItem } from '../data/surpriseConfig';
import { sanitizeImageUrl } from '../utils/surpriseLogic';
import { BouquetIllustration, SoftHeart, SunsetCoupleArtwork } from './RomanticIllustrations';

interface SpecialMomentModalProps {
  isOpen: boolean;
  title: string;
  bouquetTag: string;
  closeLabel: string;
  nextLabel: string;
  photos: CouplePhotoItem[];
  onClose: () => void;
  onNext: () => void;
}

export function SpecialMomentModal({
  isOpen,
  title,
  bouquetTag,
  closeLabel,
  nextLabel,
  photos,
  onClose,
  onNext,
}: SpecialMomentModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex(0);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && photos.length > 1) {
        setActiveIndex((prev) => (prev + 1) % photos.length);
      } else if (e.key === 'ArrowLeft' && photos.length > 1) {
        setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, photos.length]);

  if (!isOpen) return null;

  const safeIndex = photos.length > 0 ? activeIndex % photos.length : 0;
  const activePhoto = photos[safeIndex];
  const safeSrc = activePhoto ? sanitizeImageUrl(activePhoto.imageUrl) : '';
  const showImage = Boolean(safeSrc && !failedUrls[activePhoto.id]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#593c51]/45 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="special-moment-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto glass-panel rounded-3xl p-4 sm:p-6 md:p-7 text-[#80536c]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#80536c]/10">
          <div className="flex items-center gap-2">
            <SoftHeart className="w-5 h-5 text-[#eb7eb3]" />
            <h2
              id="special-moment-title"
              className="inline-flex items-center gap-2 font-script text-2xl sm:text-3xl font-bold text-[#80536c]"
            >
              <span>{title.replace(/\s*♡\s*$/u, '')}</span>
              <SoftHeart className="w-5 h-5 text-[#eb7eb3]" />
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#80536c] hover:bg-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3a7cc]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Main Content: Couple Photo Gallery + Bouquet */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 flex flex-col gap-3">
            {activePhoto ? (
              <>
                <div className="relative rounded-2xl bg-white p-3 pb-4 shadow-md border border-[#f8d9ea]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f8d9ea]/40">
                    {showImage ? (
                      <img
                        src={safeSrc}
                        alt={activePhoto.title || 'รูปคู่ของเรา'}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedUrls((prev) => ({ ...prev, [activePhoto.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <SunsetCoupleArtwork className="w-full h-full" />
                    )}

                    {photos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length)}
                          aria-label="รูปก่อนหน้า"
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#80536c] shadow hover:bg-white transition cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveIndex((prev) => (prev + 1) % photos.length)}
                          aria-label="รูปถัดไป"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#80536c] shadow hover:bg-white transition cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>

                  <div className="mt-3 px-1 text-left">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base sm:text-lg font-semibold text-[#80536c]">
                        {activePhoto.title}
                      </h3>
                      {activePhoto.dateLabel && (
                        <span className="text-xs text-[#957e9c] font-medium">
                          {activePhoto.dateLabel}
                        </span>
                      )}
                    </div>
                    {activePhoto.message && (
                      <p className="mt-1.5 text-sm leading-relaxed text-[#80536c]/90">
                        {activePhoto.message}
                      </p>
                    )}
                  </div>
                </div>

                {photos.length > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    {photos.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`ดูรูปที่ ${idx + 1}`}
                        aria-current={idx === safeIndex ? 'true' : undefined}
                        className={`h-2.5 rounded-full transition-all cursor-pointer ${
                          idx === safeIndex ? 'w-7 bg-[#ea7cb4]' : 'w-2.5 bg-[#d9bfd5] hover:bg-[#c59fc0]'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-xs text-[#957e9c] tabular-nums">
                      {safeIndex + 1} / {photos.length}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl bg-white/80 p-8 text-center text-sm text-[#957e9c]">
                ยังไม่มีรูปคู่ สามารถเพิ่มรูปคู่และข้อความได้ในระบบหลังบ้านเลยนะคะ ♡
              </div>
            )}
          </div>

          <div className="md:col-span-4 flex flex-col items-center justify-center">
            <div className="animate-float-gentle">
              <BouquetIllustration tagText={bouquetTag} />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-5 pt-4 border-t border-[#80536c]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-[#80536c] text-center sm:text-left">
            <span>ทุกภาพถ่ายคือความทรงจำที่แสนพิเศษ</span>
            <SoftHeart className="w-4 h-4 text-[#eb7eb3]" />
          </p>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 items-center justify-center rounded-full bg-white/85 px-5 text-sm font-medium text-[#80536c] border border-white shadow-sm hover:bg-white transition cursor-pointer whitespace-nowrap"
            >
              {closeLabel}
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f3a7cc] to-[#ea7cb4] px-6 text-sm font-medium text-white shadow-md hover:brightness-105 transition cursor-pointer whitespace-nowrap"
            >
              <span>{nextLabel.replace(/\s*→\s*$/u, '')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
