// Lightweight Web Audio API sound effects + High-quality Italian Web Speech API announcer

let audioCtx: AudioContext | null = null;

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
  gain.gain.setValueAtTime(0.045, now);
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
  const notes = [523.25, 659.25, 783.99]; // Warm C major chime
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + i * 0.075;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.38);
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
    const start = now + i * 0.095;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.14, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.6);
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

// --- Smart Italian Voice Selection & Ranking ---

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

  // Strongly prefer neural / natural / enhanced voices
  if (/natural|neural|online|wavenet|multilingual/i.test(name)) score += 60;
  if (/premium|enhanced|migliorata/i.test(name)) score += 48;

  // Google italiano on Chrome is significantly clearer than legacy OS voices
  if (/google.*italiano|google it/i.test(name)) score += 44;

  // Microsoft Edge natural Italian voices
  if (/elsa|isabella|diego|giuseppe/i.test(name)) score += 38;

  // Apple macOS / iOS nicer voices
  if (/federica|paola|silvia|luca|eloise|fabiola|emiliano/i.test(name)) score += 28;

  // Penalize robotic/legacy compact voices
  if (/compact|espeak|festival|novelty|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|zarvox/i.test(name)) {
    score -= 60;
  }
  if (name === 'alice' || name.startsWith('alice ')) score -= 6;
  if (name.includes('samantha') || name.includes('daniel')) score -= 30;

  // Slight preference for non-local cloud neural voices when available
  if (!v.localService) score += 6;

  return score;
}

export function getItalianVoices(): VoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices();
  const itVoices = all.filter((v) => v.lang.toLowerCase().startsWith('it'));
  return itVoices
    .map((v) => {
      const score = scoreItalianVoice(v);
      const quality: VoiceOption['quality'] =
        score >= 55 ? 'Ottima' : score >= 32 ? 'Buona' : 'Standard';
      return {
        uri: v.voiceURI,
        name: v.name
          .replace(/Microsoft\s+/i, '')
          .replace(/Online \(Natural\) - /i, '· ')
          .replace(/Google\s+/i, 'Google '),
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
    synth.cancel();

    const doSpeak = () => {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'it-IT';
      utter.rate = opts.rate ?? 0.96;
      utter.pitch = 1.0;
      const chosen = pickBestItalianVoice(opts.voiceURI);
      if (chosen) utter.voice = chosen;
      synth.speak(utter);
    };

    // Chrome sometimes returns empty getVoices() until voiceschanged fires
    if (synth.getVoices().length === 0) {
      const onVoices = () => {
        synth.removeEventListener('voiceschanged', onVoices);
        doSpeak();
      };
      synth.addEventListener('voiceschanged', onVoices);
      window.setTimeout(() => {
        synth.removeEventListener('voiceschanged', onVoices);
        doSpeak();
      }, 250);
    } else {
      doSpeak();
    }
  } catch {
    // Ignore speech errors silently
  }
}

export function formatDrawAnnouncement(num: number, smorfiaLabel?: string): string {
  if (smorfiaLabel) {
    return `${num}! ${smorfiaLabel}.`;
  }
  return `Numero ${num}!`;
}
