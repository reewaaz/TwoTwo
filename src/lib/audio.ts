import { useSyncExternalStore } from 'react';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { App as NativeApp } from '@capacitor/app';

/* ============================================================
   Squabble audio + haptics engine
   - All music and SFX are synthesised live with Web Audio (no assets).
   - Unlocks on the first user gesture, respects mute settings and
     pauses when the app goes to the background.
   ============================================================ */

export interface AudioSettings {
  music: boolean;
  sfx: boolean;
  haptics: boolean;
}

export type MusicMode = 'menu' | 'game' | 'result';

export type SfxName =
  | 'tap'
  | 'confirm'
  | 'back'
  | 'open'
  | 'pop'
  | 'swoosh'
  | 'sparkle'
  | 'correct'
  | 'coin'
  | 'wrong'
  | 'win'
  | 'bigwin'
  | 'lose'
  | 'draw'
  | 'tick'
  | 'timeup'
  | 'stamp'
  | 'twist'
  | 'riser'
  | 'dial'
  | 'bell'
  | 'pass'
  | 'boing';

const STORAGE_KEY = 'squabble.audio.v1';

function loadSettings(): AudioSettings {
  const fallback: AudioSettings = { music: true, sfx: true, haptics: true };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      music: parsed.music !== false,
      sfx: parsed.sfx !== false,
      haptics: parsed.haptics !== false,
    };
  } catch {
    return fallback;
  }
}

let settings: AudioSettings = loadSettings();
let snapshot: AudioSettings = { ...settings };
const listeners = new Set<() => void>();

function persistAndEmit() {
  snapshot = { ...settings };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // storage unavailable — fine
  }
  listeners.forEach((fn) => fn());
}

export function subscribeAudio(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getAudioSnapshot(): AudioSettings {
  return snapshot;
}

export function useAudioSettings(): AudioSettings {
  return useSyncExternalStore(subscribeAudio, getAudioSnapshot, getAudioSnapshot);
}

export function setAudioSetting(key: keyof AudioSettings, value: boolean): void {
  if (settings[key] === value) return;
  settings = { ...settings, [key]: value };
  persistAndEmit();
  if (key === 'music') {
    if (value) {
      unlockAudio();
      startMusic();
    } else {
      stopMusic();
    }
    applyVolumes();
  } else if (key === 'sfx') {
    applyVolumes();
    if (value) {
      unlockAudio();
      sfx('coin');
    }
  } else if (value) {
    triggerHaptic(12);
  }
}

/** One-tap master toggle for nav bars: turns music + SFX on or off together. */
export function toggleMasterSound(): boolean {
  const next = !(settings.music || settings.sfx);
  settings = { ...settings, music: next, sfx: next };
  persistAndEmit();
  if (next) {
    unlockAudio();
    startMusic();
    applyVolumes();
    sfx('confirm');
  } else {
    applyVolumes();
    stopMusic();
  }
  triggerHaptic(8);
  return next;
}

/* ---------------- Web Audio graph ---------------- */

type AudioContextCtor = typeof AudioContext;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicIn: GainNode | null = null;
let musicFilter: BiquadFilterNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let delaySend: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let unlocked = false;
let musicMode: MusicMode = 'menu';
let schedulerId: number | null = null;
let nextStepTime = 0;
let currentStep = 0;

const BPM = 108;
const STEP_DUR = 60 / BPM / 4; // 16th note
const TOTAL_STEPS = 128; // 8 bars

function ensureCtx(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  try {
    const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
    const AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return null;
    const c = new AC();
    ctx = c;

    master = c.createGain();
    master.gain.value = 0.82;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 20;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;
    master.connect(comp);
    comp.connect(c.destination);

    // Music bus → lowpass → volume → master
    musicIn = c.createGain();
    musicIn.gain.value = 0.9;
    musicFilter = c.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 5200;
    musicFilter.Q.value = 0.5;
    musicGain = c.createGain();
    musicGain.gain.value = 0;
    musicIn.connect(musicFilter);
    musicFilter.connect(musicGain);
    musicGain.connect(master);

    // Lead echo send
    const delay = c.createDelay(1);
    delay.delayTime.value = STEP_DUR * 3;
    const fb = c.createGain();
    fb.gain.value = 0.2;
    const wet = c.createGain();
    wet.gain.value = 0.2;
    delaySend = c.createGain();
    delaySend.gain.value = 0.32;
    delaySend.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(musicIn);

    // SFX bus
    sfxGain = c.createGain();
    sfxGain.gain.value = 0;
    sfxGain.connect(master);

    // Reusable white-noise buffer
    const len = Math.floor(c.sampleRate * 1.2);
    noiseBuffer = c.createBuffer(1, len, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    applyVolumes(true);
    return c;
  } catch {
    ctx = null;
    return null;
  }
}

function rampParam(param: AudioParam, value: number, time = 0.08, immediate = false) {
  if (!ctx) return;
  const t = ctx.currentTime;
  try {
    param.cancelScheduledValues(t);
    if (immediate) param.setValueAtTime(value, t);
    else param.setTargetAtTime(value, t, time);
  } catch {
    // ignore
  }
}

function applyVolumes(immediate = false) {
  if (!ctx) return;
  if (sfxGain) rampParam(sfxGain.gain, settings.sfx ? 0.9 : 0, 0.04, immediate);
  const modeCfg = {
    menu: { vol: 0.62, cutoff: 5400 },
    game: { vol: 0.4, cutoff: 3600 },
    result: { vol: 0.7, cutoff: 6800 },
  }[musicMode];
  if (musicGain) rampParam(musicGain.gain, settings.music ? modeCfg.vol : 0, 0.12, immediate);
  if (musicFilter) rampParam(musicFilter.frequency, modeCfg.cutoff, 0.25, immediate);
}

export function setMusicMode(mode: MusicMode): void {
  if (musicMode === mode) return;
  musicMode = mode;
  applyVolumes();
}

export function unlockAudio(): void {
  const c = ensureCtx();
  if (!c) return;
  if (unlocked) {
    if (c.state === 'suspended' && !document.hidden) c.resume().catch(() => undefined);
    return;
  }
  unlocked = true;
  const go = () => {
    if (document.hidden) return;
    if (settings.music) startMusic();
    applyVolumes();
  };
  if (c.state === 'suspended') {
    c.resume().then(go).catch(() => {
      go();
    });
  } else {
    go();
  }
}

export function pauseAudioForBackground(): void {
  stopMusic();
  if (ctx && ctx.state === 'running') ctx.suspend().catch(() => undefined);
}

export function resumeAudioFromBackground(): void {
  if (!ctx || !unlocked || document.hidden) return;
  ctx
    .resume()
    .then(() => {
      if (settings.music) startMusic();
      applyVolumes();
    })
    .catch(() => undefined);
}

/* ---------------- Haptics ---------------- */

let lastHapticAt = 0;

/** Called by the legacy `vibrate(ms)` helper and by buttons. */
export function triggerHaptic(ms = 8): void {
  if (!settings.haptics) return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastHapticAt < 28) return;
  lastHapticAt = now;

  if (Capacitor.isNativePlatform()) {
    const done = () => undefined;
    try {
      if (ms >= 22) {
        Haptics.notification({ type: NotificationType.Success }).catch(done);
      } else if (ms >= 13) {
        Haptics.impact({ style: ImpactStyle.Heavy }).catch(done);
      } else if (ms >= 8) {
        Haptics.impact({ style: ImpactStyle.Medium }).catch(done);
      } else {
        Haptics.impact({ style: ImpactStyle.Light }).catch(done);
      }
    } catch {
      // ignore
    }
    return;
  }

  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms);
  } catch {
    // ignore
  }
}

/* ---------------- SFX synthesis ---------------- */

interface ToneOpts {
  f: number;
  dur: number;
  t?: number;
  type?: OscillatorType;
  gain?: number;
  slideTo?: number;
  filter?: number;
  attack?: number;
  dest?: AudioNode;
}

function tone(o: ToneOpts): void {
  if (!ctx || !sfxGain) return;
  const t = o.t ?? ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(Math.max(20, o.f), t);
  if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slideTo), t + o.dur);

  const gain = ctx.createGain();
  const peak = Math.max(0.0002, o.gain ?? 0.1);
  const attack = Math.max(0.004, o.attack ?? 0.008);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);

  if (o.filter) {
    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = o.filter;
    osc.connect(fl);
    fl.connect(gain);
  } else {
    osc.connect(gain);
  }
  gain.connect(o.dest ?? sfxGain);
  osc.start(t);
  osc.stop(t + o.dur + 0.03);
}

interface NoiseOpts {
  dur: number;
  t?: number;
  gain?: number;
  type?: BiquadFilterType;
  freq?: number;
  freqTo?: number;
  q?: number;
  dest?: AudioNode;
}

function noise(o: NoiseOpts): void {
  if (!ctx || !sfxGain || !noiseBuffer) return;
  const t = o.t ?? ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const fl = ctx.createBiquadFilter();
  fl.type = o.type ?? 'bandpass';
  fl.frequency.setValueAtTime(o.freq ?? 1200, t);
  if (o.freqTo) fl.frequency.exponentialRampToValueAtTime(Math.max(40, o.freqTo), t + o.dur);
  fl.Q.value = o.q ?? 0.8;
  const gain = ctx.createGain();
  const peak = Math.max(0.0002, o.gain ?? 0.06);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  src.connect(fl);
  fl.connect(gain);
  gain.connect(o.dest ?? sfxGain);
  src.start(t, Math.random() * 0.5);
  src.stop(t + o.dur + 0.03);
}

let lastDialAt = 0;
let lastTickAt = 0;

export function sfx(name: SfxName, opts: { pitch?: number; urgent?: boolean } = {}): void {
  if (!settings.sfx || !unlocked) return;
  const c = ensureCtx();
  if (!c) return;
  try {
    const t = c.currentTime + 0.004;
    const p = opts.pitch ?? 1;
    switch (name) {
      case 'tap':
        tone({ f: 620 * p, dur: 0.055, type: 'sine', gain: 0.085, slideTo: 820 * p });
        break;
      case 'pop':
        tone({ f: 340 * p, dur: 0.09, type: 'sine', gain: 0.14, slideTo: 760 * p });
        tone({ f: 1200 * p, dur: 0.05, type: 'triangle', gain: 0.035, t: t + 0.01 });
        break;
      case 'confirm':
        tone({ f: 523.25 * p, dur: 0.1, type: 'triangle', gain: 0.085 });
        tone({ f: 783.99 * p, dur: 0.18, type: 'triangle', gain: 0.09, t: t + 0.07 });
        tone({ f: 1567.98 * p, dur: 0.22, type: 'sine', gain: 0.03, t: t + 0.07 });
        break;
      case 'back':
        tone({ f: 430 * p, dur: 0.1, type: 'sine', gain: 0.08, slideTo: 280 * p });
        break;
      case 'open':
        noise({ dur: 0.14, type: 'bandpass', freq: 600, freqTo: 1900, q: 0.9, gain: 0.05 });
        tone({ f: 300 * p, dur: 0.13, type: 'sine', gain: 0.07, slideTo: 660 * p });
        break;
      case 'swoosh':
        noise({ dur: 0.2, type: 'bandpass', freq: 450, freqTo: 2400, q: 0.9, gain: 0.075 });
        tone({ f: 380 * p, dur: 0.16, type: 'sine', gain: 0.055, slideTo: 760 * p });
        break;
      case 'pass':
        tone({ f: 320 * p, dur: 0.1, type: 'sine', gain: 0.06, slideTo: 220 * p });
        break;
      case 'sparkle':
        [1318.5, 1567.98, 2093, 2637].forEach((f, i) => {
          tone({ f: f * p, dur: 0.36, type: 'sine', gain: 0.05 - i * 0.006, t: t + i * 0.045 });
        });
        noise({ dur: 0.3, type: 'highpass', freq: 6000, gain: 0.02, t: t + 0.02 });
        break;
      case 'coin':
      case 'correct':
        tone({ f: 987.77 * p, dur: 0.07, type: 'triangle', gain: 0.09 });
        tone({ f: 1318.51 * p, dur: 0.24, type: 'triangle', gain: 0.105, t: t + 0.07 });
        tone({ f: 1975.53 * p, dur: 0.18, type: 'sine', gain: 0.035, t: t + 0.07 });
        break;
      case 'wrong':
        tone({ f: 220 * p, dur: 0.15, type: 'sawtooth', gain: 0.06, slideTo: 146 * p, filter: 950 });
        tone({ f: 175 * p, dur: 0.22, type: 'triangle', gain: 0.075, slideTo: 110 * p, t: t + 0.11 });
        break;
      case 'lose':
        [392, 349.23, 311.13].forEach((f, i) => {
          tone({
            f: f * p,
            dur: i === 2 ? 0.4 : 0.2,
            type: 'triangle',
            gain: 0.075,
            slideTo: f * (i === 2 ? 0.92 : 0.96),
            filter: 1400,
            t: t + i * 0.17,
          });
        });
        break;
      case 'draw':
        tone({ f: 466.16 * p, dur: 0.16, type: 'triangle', gain: 0.075 });
        tone({ f: 440 * p, dur: 0.24, type: 'triangle', gain: 0.075, t: t + 0.14 });
        break;
      case 'win':
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
          tone({ f: f * p, dur: 0.34, type: 'triangle', gain: 0.1, t: t + i * 0.085 });
          tone({ f: f * 2 * p, dur: 0.26, type: 'sine', gain: 0.03, t: t + i * 0.085 });
        });
        tone({ f: 130.81, dur: 0.42, type: 'sine', gain: 0.12 });
        noise({ dur: 0.5, type: 'highpass', freq: 5200, gain: 0.028, t: t + 0.28 });
        break;
      case 'bigwin':
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          tone({ f: f * p, dur: 0.4, type: 'triangle', gain: 0.105, t: t + i * 0.09 });
          tone({ f: f * 2 * p, dur: 0.3, type: 'sine', gain: 0.032, t: t + i * 0.09 });
        });
        [523.25, 659.25, 783.99, 1046.5].forEach((f) => {
          tone({ f: f * p, dur: 0.85, type: 'triangle', gain: 0.05, t: t + 0.56 });
        });
        tone({ f: 130.81, dur: 0.55, type: 'sine', gain: 0.14 });
        noise({ dur: 0.65, type: 'highpass', freq: 5200, gain: 0.035, t: t + 0.42 });
        break;
      case 'tick': {
        const now = c.currentTime;
        if (now - lastTickAt < 0.07) break;
        lastTickAt = now;
        tone({ f: (opts.urgent ? 1420 : 1120) * p, dur: 0.04, type: 'triangle', gain: opts.urgent ? 0.085 : 0.06 });
        noise({ dur: 0.024, type: 'highpass', freq: 2600, gain: 0.035 });
        break;
      }
      case 'timeup':
        tone({ f: 165, dur: 0.48, type: 'sawtooth', gain: 0.06, filter: 820 });
        tone({ f: 123.47, dur: 0.5, type: 'square', gain: 0.035, filter: 640, t: t + 0.04 });
        noise({ dur: 0.12, type: 'bandpass', freq: 700, gain: 0.04 });
        break;
      case 'stamp':
        tone({ f: 150 * p, dur: 0.16, type: 'sine', gain: 0.25, slideTo: 62 });
        noise({ dur: 0.05, type: 'bandpass', freq: 1050, q: 1.2, gain: 0.075 });
        tone({ f: 880 * p, dur: 0.14, type: 'triangle', gain: 0.045, t: t + 0.015 });
        break;
      case 'twist':
        tone({ f: 92, dur: 0.45, type: 'sine', gain: 0.22, slideTo: 42 });
        tone({ f: 200, dur: 0.3, type: 'sawtooth', gain: 0.055, slideTo: 880, filter: 1600 });
        noise({ dur: 0.36, type: 'bandpass', freq: 400, freqTo: 2200, q: 0.8, gain: 0.05 });
        tone({ f: 1046.5, dur: 0.32, type: 'triangle', gain: 0.045, t: t + 0.24 });
        break;
      case 'riser':
        tone({ f: 280 * p, dur: 0.25, type: 'triangle', gain: 0.05, slideTo: 920 * p });
        noise({ dur: 0.22, type: 'bandpass', freq: 800, freqTo: 3200, q: 0.8, gain: 0.035 });
        break;
      case 'dial': {
        const now = c.currentTime;
        if (now - lastDialAt < 0.045) break;
        lastDialAt = now;
        tone({ f: 760 * p, dur: 0.024, type: 'triangle', gain: 0.042 });
        break;
      }
      case 'bell':
        [1046.5, 1567.98, 2093].forEach((f, i) => {
          tone({ f: f * p, dur: 0.42, type: 'sine', gain: 0.07 - i * 0.016, t: t + i * 0.018 });
        });
        break;
      case 'boing':
        tone({ f: 130, dur: 0.16, type: 'sine', gain: 0.14, slideTo: 390 });
        tone({ f: 390, dur: 0.22, type: 'sine', gain: 0.06, slideTo: 170, t: t + 0.15 });
        break;
    }
  } catch {
    // Never let sound break a tap.
  }
}

/* ---------------- Background score (8-bar loop, 108 BPM) ---------------- */

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// Chord per bar: [bassRootMidi, [triad midi...]]
const PROGRESSION: Array<[number, number[]]> = [
  [48, [60, 64, 67]], // C
  [45, [57, 60, 64]], // Am
  [41, [57, 60, 65]], // F
  [43, [55, 59, 62]], // G
  [48, [60, 64, 67]], // C
  [45, [57, 60, 64]], // Am
  [41, [57, 60, 65]], // F
  [43, [55, 59, 62]], // G
];

// Bouncy lead melody: per bar [step, midi, lengthInSteps]
const LEAD: Array<Array<[number, number, number]>> = [
  [[0, 76, 3], [3, 79, 3], [6, 81, 2], [8, 79, 4], [12, 76, 2], [14, 74, 2]],
  [[0, 72, 3], [3, 76, 3], [6, 79, 2], [8, 76, 4], [12, 74, 2], [14, 72, 2]],
  [[0, 69, 2], [2, 72, 2], [4, 77, 3], [7, 76, 1], [8, 74, 2], [10, 72, 2], [12, 69, 4]],
  [[0, 71, 2], [2, 74, 2], [4, 79, 3], [7, 77, 1], [8, 76, 2], [10, 74, 2], [12, 71, 2], [14, 74, 2]],
  [[0, 76, 3], [3, 79, 3], [6, 84, 2], [8, 83, 2], [10, 79, 2], [12, 76, 2], [14, 74, 2]],
  [[0, 81, 3], [3, 79, 3], [6, 76, 2], [8, 72, 4], [12, 74, 2], [14, 76, 2]],
  [[0, 77, 2], [2, 81, 2], [4, 79, 2], [6, 77, 2], [8, 76, 2], [10, 74, 2], [12, 72, 4]],
  [[0, 74, 2], [2, 76, 2], [4, 74, 2], [6, 71, 2], [8, 67, 2], [10, 71, 2], [12, 74, 2], [14, 79, 2]],
];

const BASS_PATTERN: Array<[number, number]> = [
  [0, 0],
  [2, 0],
  [4, 12],
  [6, 0],
  [8, 0],
  [10, 7],
  [12, 0],
  [14, 12],
];

function musicPeak(mode: MusicMode): number {
  if (mode === 'game') return 0.78;
  if (mode === 'result') return 1.06;
  return 1;
}

function mTone(freq: number, t: number, dur: number, type: OscillatorType, gain: number, dest: AudioNode, filter?: number, slideTo?: number) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freq), t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  if (filter) {
    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = filter;
    osc.connect(fl);
    fl.connect(g);
  } else {
    osc.connect(g);
  }
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.04);
}

function mPluck(freq: number, t: number, dur: number, gain: number, sendDelay = false) {
  if (!ctx || !musicIn) return;
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const g2 = ctx.createGain();
  g2.gain.value = 0.25;
  osc.connect(g);
  osc2.connect(g2);
  g2.connect(g);
  g.connect(musicIn);
  if (sendDelay && delaySend) g.connect(delaySend);
  osc.start(t);
  osc2.start(t);
  osc.stop(t + dur + 0.05);
  osc2.stop(t + dur + 0.05);
}

function mBass(freq: number, t: number, dur: number, gain: number) {
  if (!ctx || !musicIn) return;
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(freq, t);
  const fl = ctx.createBiquadFilter();
  fl.type = 'lowpass';
  fl.frequency.value = 460;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const sg = ctx.createGain();
  sg.gain.value = 0.55;
  osc.connect(fl);
  fl.connect(g);
  sub.connect(sg);
  sg.connect(g);
  g.connect(musicIn);
  osc.start(t);
  sub.start(t);
  osc.stop(t + dur + 0.04);
  sub.stop(t + dur + 0.04);
}

function mKick(t: number, gain: number) {
  if (!ctx || !musicIn) return;
  mTone(145, t, 0.16, 'sine', gain, musicIn, undefined, 48);
  noise({ dur: 0.024, gain: gain * 0.14, freq: 1600, type: 'lowpass', t, dest: musicIn });
}

function mSnare(t: number, gain: number) {
  if (!ctx || !musicIn) return;
  noise({ dur: 0.13, type: 'bandpass', freq: 1750, q: 0.8, gain, t, dest: musicIn });
  mTone(185, t, 0.08, 'triangle', gain * 0.55, musicIn, undefined, 140);
}

function mHat(t: number, gain: number) {
  if (!ctx || !musicIn) return;
  noise({ dur: 0.035, type: 'highpass', freq: 7200, gain, t, dest: musicIn });
}

function scheduleStep(step: number, t: number) {
  if (!ctx || !musicIn) return;
  const bar = Math.floor(step / 16);
  const s = step % 16;
  const mode = musicMode;
  const peak = musicPeak(mode);
  const [bassRoot, triad] = PROGRESSION[bar];

  // Bass groove
  for (const [bs, offset] of BASS_PATTERN) {
    if (bs === s) {
      mBass(mtof(bassRoot + offset), t, 0.24, 0.155 * peak);
    }
  }

  // Chord stabs on the off-beats (two soft strums per bar variation)
  if (s === 2 || s === 6 || s === 10 || s === 14) {
    const chordGain = (mode === 'game' ? 0.036 : 0.048) * peak;
    triad.forEach((m, i) => {
      mPluck(mtof(m), t + i * 0.012, 0.26, chordGain);
    });
  }

  // Lead melody
  for (const [ls, midi, len] of LEAD[bar]) {
    if (ls === s) {
      const leadGain = (mode === 'game' ? 0.075 : 0.1) * peak;
      mPluck(mtof(midi), t, len * STEP_DUR * 0.92, leadGain, true);
      mPluck(mtof(midi - 12), t, len * STEP_DUR * 0.8, leadGain * 0.22);
    }
  }

  // Drums
  const drumPeak = mode === 'game' ? 0.78 : mode === 'result' ? 1.06 : 1;
  if (s === 0 || s === 8) mKick(t, 0.26 * drumPeak);
  if (s === 4 || s === 12) mSnare(t, 0.11 * drumPeak);
  if (s === 14 && (bar === 3 || bar === 7)) {
    mKick(t + STEP_DUR * 0.5, 0.13 * drumPeak);
    mSnare(t, 0.055 * drumPeak);
  }
  if (s % 2 === 0) mHat(t, (s % 4 === 2 ? 0.052 : 0.033) * drumPeak);
  if (mode === 'menu' && s % 2 === 1) mHat(t, 0.018);
}

function scheduleAhead() {
  if (!ctx || !settings.music || document.hidden) return;
  if (nextStepTime < ctx.currentTime - 0.15) nextStepTime = ctx.currentTime + 0.06;
  const horizon = ctx.currentTime + 0.16;
  let guard = 0;
  while (nextStepTime < horizon && guard < 8) {
    try {
      scheduleStep(currentStep, nextStepTime);
    } catch {
      // skip bad note
    }
    currentStep = (currentStep + 1) % TOTAL_STEPS;
    nextStepTime += STEP_DUR;
    guard++;
  }
}

function startMusic() {
  const c = ensureCtx();
  if (!c || schedulerId !== null || !settings.music || document.hidden) return;
  if (nextStepTime < c.currentTime - 0.2 || nextStepTime === 0) {
    nextStepTime = c.currentTime + 0.1;
  }
  schedulerId = window.setInterval(scheduleAhead, 45);
  scheduleAhead();
}

function stopMusic() {
  if (schedulerId !== null) {
    window.clearInterval(schedulerId);
    schedulerId = null;
  }
}

/* ---------------- Global wiring ---------------- */

let globalInstalled = false;

export function installGlobalAudio(): void {
  if (globalInstalled || typeof window === 'undefined') return;
  globalInstalled = true;

  const unlock = () => unlockAudio();
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('keydown', unlock);

  // One subtle, consistent click language for every button.
  document.addEventListener(
    'click',
    (e) => {
      const target = e.target as Element | null;
      if (!target || typeof target.closest !== 'function') return;
      const el = target.closest('button, a, [role="button"]') as HTMLElement | null;
      if (!el) return;
      if ((el as HTMLButtonElement).disabled) return;
      if (el.dataset.sfx === 'none') return;
      unlockAudio();
      if (el.classList.contains('game-card')) {
        sfx('swoosh');
        return;
      }
      if (el.classList.contains('back-btn')) {
        sfx('back');
        return;
      }
      if (el.classList.contains('icon-btn') || el.classList.contains('audio-toggle')) {
        sfx('tap');
        return;
      }
      if (
        el.classList.contains('btn--accent') &&
        el.closest('.handoff, .round-result, .briefing-cta, .result-actions, .roulette__actions, .setup-card, .home-hero__actions, .freq-reveal, .mind-peek__actions, .grab-end')
      ) {
        sfx('confirm');
        return;
      }
      if (el.classList.contains('btn--primary') && el.closest('.dialog')) {
        sfx('confirm');
        return;
      }
      sfx('tap');
    },
    true,
  );

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseAudioForBackground();
    else resumeAudioFromBackground();
  });

  if (Capacitor.isNativePlatform()) {
    try {
      NativeApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) resumeAudioFromBackground();
        else pauseAudioForBackground();
      }).catch(() => undefined);
    } catch {
      // ignore
    }
  }
}
