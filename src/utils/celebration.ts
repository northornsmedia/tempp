// Web Audio API sound effects + Canvas confetti engine (zero external assets required)

let audioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playPopSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);

  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

export function playBlowSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const bufferSize = ctx.sampleRate * 0.18;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(340, now + 0.18);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export function playStampSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(68, now + 0.12);

  gain.gain.setValueAtTime(0.25, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

export function playBoingSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(460, now + 0.11);
  osc.frequency.exponentialRampToValueAtTime(270, now + 0.24);

  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.27);
}

export function playFanfareSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  // Cheerful Happy Birthday melody snippet (C4 C4 D4 C4 F4 E4)
  const notes: Array<[number, number, number]> = [
    [523.25, 0.0, 0.16],
    [523.25, 0.18, 0.14],
    [587.33, 0.34, 0.28],
    [523.25, 0.64, 0.28],
    [698.46, 0.94, 0.28],
    [659.25, 1.24, 0.52],
  ];

  const base = ctx.currentTime;
  for (const [freq, offset, dur] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, base + offset);

    gain.gain.setValueAtTime(0.001, base + offset);
    gain.gain.linearRampToValueAtTime(0.16, base + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, base + offset + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(base + offset);
    osc.stop(base + offset + dur + 0.02);
  }
}

export function playFireworkSound(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Bright shimmering chord
  const freqs = [523.25, 659.25, 783.99, 1046.5];
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now + i * 0.03);
    gain.gain.setValueAtTime(0.09, now + i * 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45 + i * 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.03);
    osc.stop(now + 0.52);
  });
}

// --- Canvas Confetti Engine ---
export interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  shape: 'rect' | 'circle';
}

const CONFETTI_COLORS = [
  '#ffd166',
  '#94b2ff',
  '#eef5ff',
  '#3b8bff',
  '#68e1fd',
  '#ffb703',
  '#c4dcff',
];

type ConfettiListener = (pieces: ConfettiPiece[]) => void;
const listeners = new Set<ConfettiListener>();

export function subscribeConfetti(fn: ConfettiListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function launchConfetti(
  originXRatio = 0.5,
  originYRatio = 0.45,
  count = 75
): void {
  if (typeof window === 'undefined') return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const ox = w * originXRatio;
  const oy = h * originYRatio;

  const batch: ConfettiPiece[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 11;
    batch.push({
      x: ox + (Math.random() - 0.5) * 40,
      y: oy + (Math.random() - 0.5) * 30,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4.5,
      size: 5 + Math.random() * 6,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 14,
      life: 0,
      maxLife: 85 + Math.random() * 55,
      shape: i % 4 === 0 ? 'circle' : 'rect',
    });
  }

  listeners.forEach((fn) => fn(batch));
}

// --- Global Whole-Screen Fireworks Show Trigger ---
export interface FireworksShowRequest {
  durationMs: number;
  soundEnabled: boolean;
}

type FireworksListener = (req: FireworksShowRequest) => void;
const fireworksListeners = new Set<FireworksListener>();

export function subscribeGlobalFireworks(fn: FireworksListener): () => void {
  fireworksListeners.add(fn);
  return () => fireworksListeners.delete(fn);
}

export function launchGlobalFireworksShow(
  durationMs = 6000,
  soundEnabled = true
): void {
  fireworksListeners.forEach((fn) => fn({ durationMs, soundEnabled }));
}
