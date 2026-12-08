import React, { useEffect, useRef } from 'react';
import {
  playFireworkSound,
  subscribeGlobalFireworks,
} from '../utils/celebration';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface BurstSpark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface FlashRing {
  x: number;
  y: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

const SKY_PALETTES = [
  ['#ffd166', '#fff3b0', '#ffffff'],
  ['#3b8bff', '#94b2ff', '#eef5ff'],
  ['#ffd166', '#68e1fd', '#ffffff'],
  ['#ff6b8b', '#ffd166', '#ffffff'],
  ['#a8b4ff', '#ffffff', '#3b8bff'],
];

export const GlobalFireworksCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<BurstSpark[]>([]);
  const flashesRef = useRef<FlashRing[]>([]);
  const showUntilRef = useRef(0);
  const soundEnabledRef = useRef(true);
  const rafRef = useRef<number | null>(null);
  const lastLaunchRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const launchSkyShot = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const startX = w * (0.1 + Math.random() * 0.8);
      const targetY = h * (0.14 + Math.random() * 0.38);
      const palette =
        SKY_PALETTES[Math.floor(Math.random() * SKY_PALETTES.length)];
      const dy = h + 12 - targetY;
      // Launch upward speed tuned so rockets reach apex smoothly
      const vy = -(Math.sqrt(2 * 0.24 * dy) + (Math.random() - 0.5) * 1.2);
      const vx = (Math.random() - 0.5) * 3.2;

      rocketsRef.current.push({
        x: startX,
        y: h + 12,
        vx,
        vy,
        targetY,
        color: palette[0],
        trail: [],
      });
    };

    const detonate = (x: number, y: number) => {
      playFireworkSound(soundEnabledRef.current);
      const palette =
        SKY_PALETTES[Math.floor(Math.random() * SKY_PALETTES.length)];

      flashesRef.current.push({
        x,
        y,
        r: 6,
        color: palette[0],
        life: 0,
        maxLife: 20,
      });

      const count = 64;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.8 + Math.random() * 6.2;
        sparksRef.current.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[i % palette.length],
          size: 1.6 + Math.random() * 2.2,
          life: 0,
          maxLife: 48 + Math.random() * 32,
        });
      }

      // Inner secondary sparkle ring
      for (let j = 0; j < 20; j++) {
        const angle = (Math.PI * 2 * j) / 20;
        const speed = 1.2 + Math.random() * 2.2;
        sparksRef.current.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: '#ffffff',
          size: 1.4,
          life: 0,
          maxLife: 34 + Math.random() * 18,
        });
      }
    };

    const tick = (now: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (now < showUntilRef.current && now - lastLaunchRef.current > 260) {
        launchSkyShot();
        if (Math.random() > 0.55) {
          launchSkyShot();
        }
        lastLaunchRef.current = now;
      }

      // Draw and advance rising sky-shot rockets
      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.24;

        // Draw glowing comet tail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.globalAlpha = ratio * 0.75;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5 + ratio * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.vy >= 0 || r.y <= r.targetY) {
          detonate(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      // Expanding flash rings
      const flashes = flashesRef.current;
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life += 1;
        f.r += 3.6;
        const alpha = Math.max(0, 1 - f.life / f.maxLife) * 0.45;
        if (alpha <= 0) {
          flashes.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = f.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Burst sparks with motion trails
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        s.px = s.x;
        s.py = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.085;
        s.vx *= 0.972;
        s.vy *= 0.972;

        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        if (alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const active =
        now < showUntilRef.current ||
        rockets.length > 0 ||
        sparks.length > 0 ||
        flashes.length > 0;

      if (active) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        rafRef.current = null;
      }
    };

    const unsub = subscribeGlobalFireworks(({ durationMs, soundEnabled }) => {
      soundEnabledRef.current = soundEnabled;
      const now = performance.now();
      showUntilRef.current = Math.max(showUntilRef.current, now + durationMs);
      lastLaunchRef.current = now;

      // Immediate opening salvo of 3 sky shots across the viewport
      launchSkyShot();
      launchSkyShot();
      launchSkyShot();

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    });

    return () => {
      unsub();
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="global-fireworks-canvas"
      aria-hidden="true"
    />
  );
};
