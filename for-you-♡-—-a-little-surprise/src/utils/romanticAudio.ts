import type { SongTrack } from '../data/surpriseConfig';

const MELODIES: Record<SongTrack['melodyPreset'], number[]> = {
  // Soft Cmaj9 / Fmaj7 romantic music-box arpeggio (Hz)
  'sakura-waltz': [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 698.46, 880.0, 1046.5, 880.0, 698.46],
  // Dreamy Fmaj7 -> G6 lullaby
  'starlight-lullaby': [349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 392.0, 493.88, 587.33, 783.99, 587.33, 493.88],
  // Warm Dmaj7 gentle chimes
  'warm-promise': [587.33, 739.99, 880.0, 1108.73, 880.0, 739.99, 493.88, 659.25, 783.99, 987.77, 783.99, 659.25],
};

/**
 * Lightweight Web Audio synthesizer for dreamy music-box accompaniment.
 * Also supports an optional custom audioSrc URL via HTMLAudioElement.
 */
class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private intervalId: number | null = null;
  private step = 0;
  private playing = false;
  private muted = false;
  private preset: SongTrack['melodyPreset'] = 'sakura-waltz';
  private customAudio: HTMLAudioElement | null = null;
  private customSrc: string | undefined;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playBellNote(freq: number, duration = 1.35, volume = 0.055) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.2, now + 0.02);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(ctx.destination);
    overtoneGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  public start(preset: SongTrack['melodyPreset'], audioSrc?: string) {
    this.preset = preset;
    this.playing = true;

    if (audioSrc && audioSrc !== this.customSrc) {
      this.stopCustomAudio();
      this.customSrc = audioSrc;
      try {
        this.customAudio = new Audio(audioSrc);
        this.customAudio.loop = true;
        this.customAudio.muted = this.muted;
        this.customAudio.volume = 0.45;
      } catch {
        this.customAudio = null;
      }
    } else if (!audioSrc) {
      this.stopCustomAudio();
      this.customSrc = undefined;
    }

    if (this.customAudio) {
      void this.customAudio.play().catch(() => {
        // Fallback to synthesized chimes if local audio fails to play
        this.startChimeLoop();
      });
      return;
    }

    this.startChimeLoop();
  }

  private startChimeLoop() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    const notes = MELODIES[this.preset];
    this.playBellNote(notes[this.step % notes.length]);
    this.step++;

    this.intervalId = window.setInterval(() => {
      if (!this.playing) return;
      const currentNotes = MELODIES[this.preset];
      this.playBellNote(currentNotes[this.step % currentNotes.length]);
      this.step++;
    }, 620);
  }

  private stopCustomAudio() {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
  }

  public pause() {
    this.playing = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.customAudio) {
      this.customAudio.muted = muted;
    }
  }

  public setPreset(preset: SongTrack['melodyPreset'], audioSrc?: string) {
    this.preset = preset;
    this.step = 0;
    if (this.playing) {
      this.start(preset, audioSrc);
    }
  }

  public playChimeOnce() {
    if (this.muted) return;
    this.playBellNote(783.99, 0.9, 0.045);
    window.setTimeout(() => this.playBellNote(1046.5, 1.1, 0.04), 130);
  }

  public playMatchSfx(combo = 1) {
    if (this.muted) return;
    const baseNotes = [587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = baseNotes[Math.min(Math.max(combo - 1, 0), baseNotes.length - 1)];
    this.playBellNote(freq, 0.35, 0.045);
    window.setTimeout(() => this.playBellNote(freq * 1.25, 0.4, 0.035), 75);
  }

  public playSwapFailSfx() {
    if (this.muted) return;
    this.playBellNote(329.63, 0.18, 0.03);
  }

  public playVictoryFanfare() {
    if (this.muted) return;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    fanfare.forEach((freq, idx) => {
      window.setTimeout(() => this.playBellNote(freq, 0.9, 0.05), idx * 110);
    });
  }
}

export const romanticAudio = new RomanticAudioEngine();
