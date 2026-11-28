import {
  SURPRISE_CONFIG,
  type ChatChoiceOption,
  type ChatStepItem,
  type CouplePhotoItem,
  type GameRewardItem,
  type MemoryItem,
  type SurpriseConfig,
} from '../data/surpriseConfig.ts';

export type SceneId = 'envelope' | 'bloom' | 'song' | 'chat' | 'memories' | 'game';

export interface PetalSpec {
  id: number;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftX: number;
  driftRot: number;
  variant: 'blush' | 'rose' | 'ivory';
}

export interface SparkleSpec {
  id: number;
  leftPercent: number;
  topPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

export interface BloomFlowerSpec {
  id: number;
  ring: number;
  angleDeg: number;
  radiusPercent: number;
  scale: number;
  delaySec: number;
  rotation: number;
  tone: 'pink' | 'blush' | 'cream' | 'lavender';
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      const candidate = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }
      const segments = url.pathname.split('/').filter(Boolean);
      const embedIdx = segments.findIndex((s) => s === 'embed' || s === 'shorts' || s === 'live');
      if (embedIdx !== -1 && segments[embedIdx + 1]) {
        const candidate = segments[embedIdx + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function buildYouTubeEmbedUrl(urlOrId: string): string | null {
  const id = extractYouTubeId(urlOrId);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

/**
 * Validates image URLs to prevent XSS/script injection via href/src.
 */
export function sanitizeImageUrl(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }

  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }

  return '';
}

function asString(value: unknown, fallback: string, maxLen = 600): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.slice(0, maxLen);
}

function normalizeChoice(raw: unknown, fallback: ChatChoiceOption, fallbackId: string): ChatChoiceOption {
  if (!raw || typeof raw !== 'object') return fallback;
  const c = raw as Record<string, unknown>;
  return {
    id: asString(c.id, fallbackId, 60) || fallbackId,
    label: asString(c.label, fallback.label, 120) || fallback.label,
    reply: asString(c.reply, fallback.reply, 400) || fallback.reply,
  };
}

/**
 * Validates and normalizes incoming SurpriseConfig payloads (used both on server and client).
 */
export function normalizeSurpriseConfig(raw: unknown): SurpriseConfig {
  const base = structuredClone(SURPRISE_CONFIG);
  if (!raw || typeof raw !== 'object') {
    return base;
  }

  const obj = raw as Record<string, unknown>;
  base.brandLabel = asString(obj.brandLabel, base.brandLabel, 60) || base.brandLabel;

  if (obj.intro && typeof obj.intro === 'object') {
    const intro = obj.intro as Record<string, unknown>;
    base.intro.heading = asString(intro.heading, base.intro.heading, 120) || base.intro.heading;
    base.intro.prompt = asString(intro.prompt, base.intro.prompt, 120) || base.intro.prompt;
    base.intro.sealText = asString(intro.sealText, base.intro.sealText, 120) || base.intro.sealText;
  }

  if (obj.songSection && typeof obj.songSection === 'object') {
    const song = obj.songSection as Record<string, unknown>;
    base.songSection.heading = asString(song.heading, base.songSection.heading, 100) || base.songSection.heading;
    base.songSection.subtitle = asString(song.subtitle, base.songSection.subtitle, 160) || base.songSection.subtitle;
    base.songSection.cassetteTitle = asString(song.cassetteTitle, base.songSection.cassetteTitle, 120) || base.songSection.cassetteTitle;
    base.songSection.cassetteArtist = asString(song.cassetteArtist, base.songSection.cassetteArtist, 120) || base.songSection.cassetteArtist;
    base.songSection.youtubeUrlOrId = asString(song.youtubeUrlOrId, base.songSection.youtubeUrlOrId, 300);
    base.songSection.videoTitle = asString(song.videoTitle, base.songSection.videoTitle, 160) || base.songSection.videoTitle;
    base.songSection.note = asString(song.note, base.songSection.note, 500);
    base.songSection.openVideoLabel = asString(song.openVideoLabel, base.songSection.openVideoLabel, 80) || base.songSection.openVideoLabel;
    base.songSection.nextButtonLabel = asString(song.nextButtonLabel, base.songSection.nextButtonLabel, 60) || base.songSection.nextButtonLabel;
  }

  if (obj.specialMomentModal && typeof obj.specialMomentModal === 'object') {
    const modal = obj.specialMomentModal as Record<string, unknown>;
    base.specialMomentModal.title = asString(modal.title, base.specialMomentModal.title, 120) || base.specialMomentModal.title;
    base.specialMomentModal.bouquetTag = asString(modal.bouquetTag, base.specialMomentModal.bouquetTag, 40) || base.specialMomentModal.bouquetTag;
    base.specialMomentModal.closeLabel = asString(modal.closeLabel, base.specialMomentModal.closeLabel, 40) || base.specialMomentModal.closeLabel;
    base.specialMomentModal.nextLabel = asString(modal.nextLabel, base.specialMomentModal.nextLabel, 60) || base.specialMomentModal.nextLabel;

    if (Array.isArray(modal.photos)) {
      const cleanedPhotos: CouplePhotoItem[] = modal.photos
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .slice(0, 20)
        .map((p, idx) => ({
          id: asString(p.id, `photo-${idx + 1}`, 60) || `photo-${idx + 1}`,
          imageUrl: sanitizeImageUrl(typeof p.imageUrl === 'string' ? p.imageUrl : ''),
          title: asString(p.title, 'ความทรงจำของเรา ♡', 140),
          message: asString(p.message, '', 500),
          dateLabel: asString(p.dateLabel, '', 60),
        }));
      base.specialMomentModal.photos = cleanedPhotos;
    }
  }

  if (obj.chatSection && typeof obj.chatSection === 'object') {
    const chat = obj.chatSection as Record<string, unknown>;
    base.chatSection.heading = asString(chat.heading, base.chatSection.heading, 120) || base.chatSection.heading;
    base.chatSection.subtitle = asString(chat.subtitle, base.chatSection.subtitle, 160) || base.chatSection.subtitle;
    base.chatSection.partnerName = asString(chat.partnerName, base.chatSection.partnerName, 80) || base.chatSection.partnerName;
    base.chatSection.partnerStatus = asString(chat.partnerStatus, base.chatSection.partnerStatus, 100) || base.chatSection.partnerStatus;
    base.chatSection.openingMessage = asString(chat.openingMessage, base.chatSection.openingMessage, 300) || base.chatSection.openingMessage;
    base.chatSection.endingMessage = asString(chat.endingMessage, base.chatSection.endingMessage, 300) || base.chatSection.endingMessage;
    base.chatSection.nextButtonLabel = asString(chat.nextButtonLabel, base.chatSection.nextButtonLabel, 80) || base.chatSection.nextButtonLabel;

    if (typeof chat.autoRedirectSeconds === 'number' && Number.isFinite(chat.autoRedirectSeconds)) {
      base.chatSection.autoRedirectSeconds = Math.max(1, Math.min(30, Math.round(chat.autoRedirectSeconds)));
    }

    if (Array.isArray(chat.steps)) {
      const defaultStep = base.chatSection.steps[0];
      const cleanedSteps: ChatStepItem[] = chat.steps
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 15)
        .map((s, idx) => {
          const fallbackStep = base.chatSection.steps[idx % base.chatSection.steps.length] ?? defaultStep;
          const rawChoices = Array.isArray(s.choices) ? s.choices : [];
          const stepId = asString(s.id, `step-${idx + 1}`, 60) || `step-${idx + 1}`;
          return {
            id: stepId,
            prompt: asString(s.prompt, fallbackStep.prompt, 300) || fallbackStep.prompt,
            time: asString(s.time, fallbackStep.time, 20) || fallbackStep.time,
            choices: [
              normalizeChoice(rawChoices[0], fallbackStep.choices[0], `${stepId}-c1`),
              normalizeChoice(rawChoices[1], fallbackStep.choices[1], `${stepId}-c2`),
              normalizeChoice(rawChoices[2], fallbackStep.choices[2], `${stepId}-c3`),
            ],
          };
        });
      if (cleanedSteps.length > 0) {
        base.chatSection.steps = cleanedSteps;
      }
    }
  }

  if (obj.memoriesSection && typeof obj.memoriesSection === 'object') {
    const mem = obj.memoriesSection as Record<string, unknown>;
    base.memoriesSection.heading = asString(mem.heading, base.memoriesSection.heading, 120) || base.memoriesSection.heading;
    base.memoriesSection.subtitle = asString(mem.subtitle, base.memoriesSection.subtitle, 180) || base.memoriesSection.subtitle;
    base.memoriesSection.homeButtonLabel = asString(mem.homeButtonLabel, base.memoriesSection.homeButtonLabel, 60) || base.memoriesSection.homeButtonLabel;
    base.memoriesSection.playGameLabel = asString(mem.playGameLabel, base.memoriesSection.playGameLabel, 80) || base.memoriesSection.playGameLabel;
    base.memoriesSection.polaroidCaption = asString(mem.polaroidCaption, base.memoriesSection.polaroidCaption, 100) || base.memoriesSection.polaroidCaption;
    base.memoriesSection.couplePhotoUrl = sanitizeImageUrl(typeof mem.couplePhotoUrl === 'string' ? mem.couplePhotoUrl : '');
    base.memoriesSection.couplePhotoAlt = asString(mem.couplePhotoAlt, base.memoriesSection.couplePhotoAlt, 160) || base.memoriesSection.couplePhotoAlt;

    const validIcons = new Set<MemoryItem['icon']>(['calendar', 'map-pin', 'cake', 'star', 'infinity']);
    if (Array.isArray(mem.cards)) {
      const cleanedCards: MemoryItem[] = mem.cards
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .slice(0, 12)
        .map((c, idx) => ({
          id: asString(c.id, `card-${idx + 1}`, 60) || `card-${idx + 1}`,
          icon: validIcons.has(c.icon as MemoryItem['icon']) ? (c.icon as MemoryItem['icon']) : 'star',
          title: asString(c.title, 'ความทรงจำ', 100),
          value: asString(c.value, '', 140),
          detail: asString(c.detail, '', 240),
        }));
      if (cleanedCards.length > 0) {
        base.memoriesSection.cards = cleanedCards;
      }
    }
  }

  if (obj.gameSection && typeof obj.gameSection === 'object') {
    const game = obj.gameSection as Record<string, unknown>;
    base.gameSection.heading = asString(game.heading, base.gameSection.heading, 120) || base.gameSection.heading;
    base.gameSection.subtitle = asString(game.subtitle, base.gameSection.subtitle, 200) || base.gameSection.subtitle;
    base.gameSection.instruction = asString(game.instruction, base.gameSection.instruction, 240) || base.gameSection.instruction;
    base.gameSection.rewardHeading = asString(game.rewardHeading, base.gameSection.rewardHeading, 140) || base.gameSection.rewardHeading;
    base.gameSection.rewardSubtitle = asString(game.rewardSubtitle, base.gameSection.rewardSubtitle, 180) || base.gameSection.rewardSubtitle;
    base.gameSection.replayButtonLabel = asString(game.replayButtonLabel, base.gameSection.replayButtonLabel, 80) || base.gameSection.replayButtonLabel;
    base.gameSection.homeButtonLabel = asString(game.homeButtonLabel, base.gameSection.homeButtonLabel, 80) || base.gameSection.homeButtonLabel;

    const validRewardIcons = new Set<GameRewardItem['icon']>(['kiss', 'cheek', 'hug', 'gift', 'heart']);
    if (Array.isArray(game.rewards)) {
      const cleanedRewards: GameRewardItem[] = game.rewards
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .slice(0, 20)
        .map((r, idx) => ({
          id: asString(r.id, `reward-${idx + 1}`, 60) || `reward-${idx + 1}`,
          icon: validRewardIcons.has(r.icon as GameRewardItem['icon'])
            ? (r.icon as GameRewardItem['icon'])
            : 'heart',
          title: asString(r.title, 'รางวัลพิเศษ ♡', 120) || 'รางวัลพิเศษ ♡',
          description: asString(r.description, '', 300),
        }));
      if (cleanedRewards.length > 0) {
        base.gameSection.rewards = cleanedRewards;
      }
    }
  }

  return base;
}

export function nextTrackIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current + 1) % total;
}

export function prevTrackIndex(current: number, total: number): number {
  if (total <= 0) return 0;
  return (current - 1 + total) % total;
}

export function resolveInitialScene(search: string): SceneId {
  const params = new URLSearchParams(search);
  const sceneParam = params.get('scene');
  if (
    sceneParam === 'song' ||
    sceneParam === 'chat' ||
    sceneParam === 'memories' ||
    sceneParam === 'game' ||
    sceneParam === 'envelope' ||
    sceneParam === 'bloom'
  ) {
    return sceneParam;
  }
  if (params.get('autostart') === '1') {
    return 'song';
  }
  return 'envelope';
}

export function isAdminRequested(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('admin') === '1';
}

export function generatePetals(count: number): PetalSpec[] {
  const variants: PetalSpec['variant'][] = ['blush', 'rose', 'ivory'];
  const petals: PetalSpec[] = [];
  for (let i = 0; i < count; i++) {
    const seed = (i * 37 + 13) % 100;
    petals.push({
      id: i,
      leftPercent: (i * (100 / Math.max(count, 1)) + (seed % 7)) % 98,
      sizePx: 12 + (seed % 14),
      durationSec: 8 + (seed % 6),
      delaySec: -((i * 1.37) % 10),
      driftX: (i % 2 === 0 ? 1 : -1) * (24 + (seed % 48)),
      driftRot: (i % 2 === 0 ? 1 : -1) * (160 + (seed % 180)),
      variant: variants[i % variants.length],
    });
  }
  return petals;
}

export function generateSparkles(count: number): SparkleSpec[] {
  const sparkles: SparkleSpec[] = [];
  for (let i = 0; i < count; i++) {
    const s1 = (i * 53 + 17) % 94;
    const s2 = (i * 71 + 29) % 90;
    sparkles.push({
      id: i,
      leftPercent: 3 + s1,
      topPercent: 5 + s2,
      sizePx: 6 + (i % 4) * 3,
      durationSec: 2.4 + (i % 5) * 0.55,
      delaySec: (i % 6) * 0.45,
    });
  }
  return sparkles;
}

export function generateBloomFlowers(): BloomFlowerSpec[] {
  const tones: BloomFlowerSpec['tone'][] = ['pink', 'blush', 'cream', 'lavender'];
  const rings = [
    { ring: 0, count: 1, radius: 0, scaleBase: 1.7, delayBase: 0 },
    { ring: 1, count: 6, radius: 8, scaleBase: 1.4, delayBase: 0.08 },
    { ring: 2, count: 10, radius: 17, scaleBase: 1.22, delayBase: 0.18 },
    { ring: 3, count: 15, radius: 29, scaleBase: 1.05, delayBase: 0.32 },
    { ring: 4, count: 20, radius: 44, scaleBase: 0.92, delayBase: 0.48 },
  ];

  const items: BloomFlowerSpec[] = [];
  let id = 0;

  for (const r of rings) {
    for (let i = 0; i < r.count; i++) {
      const angleDeg = r.count === 1 ? 0 : (360 / r.count) * i + r.ring * 14;
      items.push({
        id: id++,
        ring: r.ring,
        angleDeg,
        radiusPercent: r.radius,
        scale: r.scaleBase + ((i % 3) - 1) * 0.12,
        delaySec: r.delayBase + (i % 4) * 0.04,
        rotation: (i * 41 + r.ring * 23) % 360,
        tone: tones[(id + r.ring) % tones.length],
      });
    }
  }

  return items;
}
