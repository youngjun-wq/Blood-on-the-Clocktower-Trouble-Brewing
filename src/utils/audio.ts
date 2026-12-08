import { SoundCueType } from '../types/game';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * 밤 시작: 낮고 묵직한 시계탑 종소리 (Clocktower Bell Toll)
 */
export function playNightBell(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Deep gothic bell partials (fundamental + minor third + octave + metallic shimmer)
  const partials = [
    { freq: 110, gain: 0.34, decay: 3.6 },
    { freq: 164.81, gain: 0.16, decay: 2.9 },
    { freq: 220, gain: 0.22, decay: 2.5 },
    { freq: 261.63, gain: 0.11, decay: 2.1 },
    { freq: 329.63, gain: 0.08, decay: 1.7 },
    { freq: 523.25, gain: 0.04, decay: 1.1 },
  ];

  // Strike twice gently like a midnight chime
  [0, 1.35].forEach((offset, strikeIdx) => {
    const scale = strikeIdx === 0 ? 1 : 0.72;
    partials.forEach(({ freq, gain, decay }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = freq < 200 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      // Slight pitch drop on heavy bell hit
      osc.frequency.exponentialRampToValueAtTime(freq * 0.992, now + offset + decay);

      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(gain * scale, now + offset + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + decay);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + decay + 0.05);
    });
  });
}

/**
 * 낮 시작: 맑은 아침 알림음 (Morning Town Chime)
 */
export function playDayChime(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 440, delay: 0, decay: 1.1 },
    { freq: 554.37, delay: 0.16, decay: 1.2 },
    { freq: 659.25, delay: 0.32, decay: 1.6 },
    { freq: 880, delay: 0.5, decay: 2.0 },
  ];

  notes.forEach(({ freq, delay, decay }) => {
    const osc = ctx.createOscillator();
    const oscOver = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + delay);
    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2, now + delay);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.08, now + delay);

    g.gain.setValueAtTime(0.0001, now + delay);
    g.gain.linearRampToValueAtTime(0.18, now + delay + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + delay + decay);

    osc.connect(g);
    oscOver.connect(overGain);
    overGain.connect(g);
    g.connect(ctx.destination);

    osc.start(now + delay);
    oscOver.start(now + delay);
    osc.stop(now + delay + decay + 0.05);
    oscOver.stop(now + delay + decay + 0.05);
  });
}

/**
 * 처형 확정: 묵직한 타격음 (Execution Gavel & Sub-Bass Impact)
 */
export function playExecutionImpact(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Sub-bass heavy thud
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(140, now);
  sub.frequency.exponentialRampToValueAtTime(36, now + 0.55);

  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.55, now + 0.015);
  subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 1.45);

  // Filtered noise transient (wood/iron impact)
  const bufferSize = Math.floor(ctx.sampleRate * 0.35);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.06));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(620, now);
  filter.frequency.exponentialRampToValueAtTime(110, now + 0.32);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.45, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // Dark dissonant brassy undertone
  [73.42, 77.78].forEach((freq) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + 0.02);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(280, now + 0.02);

    g.gain.setValueAtTime(0.001, now + 0.02);
    g.gain.linearRampToValueAtTime(0.11, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    osc.start(now + 0.02);
    osc.stop(now + 1.65);
  });
}

export function playSoundCue(type: SoundCueType, muted: boolean): void {
  if (type === 'night') playNightBell(muted);
  else if (type === 'day') playDayChime(muted);
  else if (type === 'execution') playExecutionImpact(muted);
}
