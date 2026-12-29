// Lightweight Web Audio API sound effects + Real Neural Italian MP3 Voice Pack
import type { PrizeType } from './cartella';
import type { VoicePack } from '../types';

let audioCtx: AudioContext | null = null;
let currentClip: HTMLAudioElement | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTick() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

export function playDrawChime() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + i * 0.065;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.065);
    osc.stop(start + 0.32);
  });
}

export function playWinFanfare() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + i * 0.09;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.11, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.5);
  });
}

export function playChipTap() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(360, now);
  osc.frequency.exponentialRampToValueAtTime(165, now + 0.055);
  gain.gain.setValueAtTime(0.085, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);
}

// --- Neural MP3 Clip Playback ---

function stopCurrentVoice() {
  if (currentClip) {
    currentClip.pause();
    currentClip.currentTime = 0;
    currentClip = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function playMp3(url: string, rate = 1.0, onEnded?: () => void): Promise<void> {
  return new Promise((resolve, reject) => {
    stopCurrentVoice();
    const audio = new Audio(url);
    audio.playbackRate = Math.min(1.25, Math.max(0.75, rate));
    currentClip = audio;
    audio.onended = () => {
      if (currentClip === audio) currentClip = null;
      onEnded?.();
      resolve();
    };
    audio.onerror = () => {
      if (currentClip === audio) currentClip = null;
      reject(new Error(`Audio failed: ${url}`));
    };
    audio.play().catch((err) => {
      if (currentClip === audio) currentClip = null;
      reject(err);
    });
  });
}

export interface VoicePlayOptions {
  voicePack?: VoicePack;
  voiceURI?: string;
  rate?: number;
  smorfiaLabel?: string;
}

export function playNumberAudio(num: number, opts: VoicePlayOptions = {}) {
  const pack = opts.voicePack ?? 'isabella';
  const rate = opts.rate ?? 1.0;

  if (pack === 'browser') {
    speakItalian(formatDrawAnnouncement(num, opts.smorfiaLabel), {
      voiceURI: opts.voiceURI,
      rate,
    });
    return;
  }

  playMp3(`/audio/${pack}/${num}.mp3`, rate).catch(() => {
    // Graceful fallback if offline before cached
    speakItalian(formatDrawAnnouncement(num, opts.smorfiaLabel), {
      voiceURI: opts.voiceURI,
      rate,
    });
  });
}

export function playPrizeAudio(prize: PrizeType, opts: VoicePlayOptions = {}) {
  const pack = opts.voicePack ?? 'isabella';
  const rate = opts.rate ?? 1.0;

  if (pack === 'browser') {
    speakItalian(`${prize}!`, { voiceURI: opts.voiceURI, rate });
    return;
  }

  playMp3(`/audio/${pack}/${prize}.mp3`, rate).catch(() => {
    speakItalian(`${prize}!`, { voiceURI: opts.voiceURI, rate });
  });
}

export function playVoicePreview(opts: VoicePlayOptions = {}) {
  const pack = opts.voicePack ?? 'isabella';
  const rate = opts.rate ?? 1.0;

  if (pack === 'browser') {
    speakItalian('Venticinque! Natale. Benvenuti alla Tombola di Serena!', {
      voiceURI: opts.voiceURI,
      rate,
    });
    return;
  }

  playMp3(`/audio/${pack}/prova.mp3`, rate).catch(() => {
    speakItalian('Venticinque! Natale. Benvenuti alla Tombola di Serena!', {
      voiceURI: opts.voiceURI,
      rate,
    });
  });
}

// --- Fallback Browser Italian Voice Selection ---

export interface VoiceOption {
  uri: string;
  name: string;
  lang: string;
  quality: 'Ottima' | 'Buona' | 'Standard';
  score: number;
}

function scoreItalianVoice(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase();
  const lang = v.lang.toLowerCase();
  let score = 0;

  if (lang === 'it-it' || lang === 'it_it') score += 20;
  else if (lang.startsWith('it')) score += 10;

  if (/natural|neural|online|wavenet|multilingual/i.test(name)) score += 60;
  if (/premium|enhanced|migliorata/i.test(name)) score += 48;
  if (/google.*italiano|google it/i.test(name)) score += 44;
  if (/elsa|isabella|diego|giuseppe/i.test(name)) score += 38;
  if (/federica|paola|silvia|luca|eloise|fabiola|emiliano/i.test(name)) score += 28;
  if (/compact|espeak|festival|novelty/i.test(name)) score -= 60;
  if (name === 'alice' || name.startsWith('alice ')) score -= 6;
  if (!v.localService) score += 6;
  return score;
}

export function getItalianVoices(): VoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices();
  return all
    .filter((v) => v.lang.toLowerCase().startsWith('it'))
    .map((v) => {
      const score = scoreItalianVoice(v);
      const quality: VoiceOption['quality'] =
        score >= 55 ? 'Ottima' : score >= 32 ? 'Buona' : 'Standard';
      return {
        uri: v.voiceURI,
        name: v.name
          .replace(/Microsoft\s+/i, '')
          .replace(/Online \(Natural\) - /i, '· '),
        lang: v.lang,
        quality,
        score,
      };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

export function pickBestItalianVoice(preferredURI?: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const all = window.speechSynthesis.getVoices();
  if (all.length === 0) return null;
  if (preferredURI) {
    const exact = all.find((v) => v.voiceURI === preferredURI);
    if (exact) return exact;
  }
  const ranked = getItalianVoices();
  if (ranked.length === 0) return null;
  return all.find((v) => v.voiceURI === ranked[0].uri) ?? null;
}

export interface SpeakOptions {
  voiceURI?: string;
  rate?: number;
}

export function speakItalian(text: string, opts: SpeakOptions = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    stopCurrentVoice();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'it-IT';
    utter.rate = opts.rate ?? 0.96;
    utter.pitch = 1.0;
    const chosen = pickBestItalianVoice(opts.voiceURI);
    if (chosen) utter.voice = chosen;
    synth.speak(utter);
  } catch {
    // Ignore speech errors silently
  }
}

export function formatDrawAnnouncement(num: number, smorfiaLabel?: string): string {
  if (smorfiaLabel) return `${num}! ${smorfiaLabel}.`;
  return `Numero ${num}!`;
}
