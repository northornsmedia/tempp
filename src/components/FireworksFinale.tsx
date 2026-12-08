import React, { useEffect, useRef, useState } from 'react';
import { launchConfetti, playFireworkSound } from '../utils/celebration';

interface FireworksFinaleProps {
  bossName: string;
  soundEnabled: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

const FIREWORK_COLORS = ['#ffd166', '#94b2ff', '#eef5ff', '#3b8bff', '#68e1fd', '#ffb703'];

export const FireworksFinale: React.FC<FireworksFinaleProps> = ({
  bossName,
  soundEnabled,
}) => {
  const [burstCount, setBurstCount] = useState(0);
  const skyRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);

  useEffect(() => {
    const canvas = skyRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    const loop = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.fillStyle = 'rgba(0, 1, 46, 0.22)';
      ctx.fillRect(0, 0, rect.width, rect.height);

      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.vx *= 0.98;

        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        if (alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const spawnFirework = (x: number, y: number) => {
    playFireworkSound(soundEnabled);
    setBurstCount((c) => c + 1);
    const palette = [
      FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
      '#eef5ff',
      '#ffd166',
    ];
    for (let i = 0; i < 52; i++) {
      const angle = (Math.PI * 2 * i) / 52 + (Math.random() - 0.5) * 0.14;
      const speed = 1.8 + Math.random() * 4.5;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: palette[i % palette.length],
        life: 0,
        maxLife: 48 + Math.random() * 26,
        size: 1.7 + Math.random() * 2.1,
      });
    }
  };

  const handleSkyClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnFirework(e.clientX - rect.left, e.clientY - rect.top);
  };

  const launchFinale = () => {
    const canvas = skyRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    launchConfetti(0.5, 0.7, 100);
    [0.2, 0.5, 0.8, 0.34, 0.66].forEach((xr, idx) => {
      setTimeout(() => {
        spawnFirework(rect.width * xr, rect.height * (0.24 + (idx % 2) * 0.22));
      }, idx * 170);
    });
  };

  return (
    <section className="finale-section" id="fireworks">
      <div className="fireworks-box">
        <canvas
          ref={skyRef}
          className="fireworks-canvas"
          onClick={handleSkyClick}
          aria-label="Interactive United Kingdom fireworks night sky, click anywhere to launch fireworks"
        />

        {/* Delicate London Skyline Horizon (Big Ben, London Eye, The Shard, Gherkin) */}
        <svg
          className="london-skyline"
          viewBox="0 0 1200 140"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* London Eye */}
          <circle cx="240" cy="86" r="36" fill="none" stroke="rgba(148,178,255,0.22)" strokeWidth="2.5" />
          <circle cx="240" cy="86" r="24" fill="none" stroke="rgba(148,178,255,0.14)" strokeWidth="1" />
          <path d="M222 128 L240 86 L258 128" fill="none" stroke="rgba(148,178,255,0.22)" strokeWidth="2" />

          {/* Big Ben / Westminster + City Towers + The Shard */}
          <path
            d="M0 140 L0 112 L75 112 L75 94 L118 94 L118 116 L158 116 L158 84 L176 84 L176 116 L310 116 L310 88 L352 88 L352 114 L390 114 L390 54 L396 34 L402 54 L402 114 L436 114 L436 96 L488 96 L488 118 L560 118 L560 76 L592 76 L592 114 L650 114 L650 86 C650 62, 672 52, 672 52 C672 52, 694 62, 694 86 L694 116 L756 116 L782 14 L808 116 L856 116 L856 70 L896 70 L896 112 L944 112 L944 82 L980 82 L980 116 L1046 116 L1046 92 L1098 92 L1098 118 L1200 118 L1200 140 Z"
            fill="#00012c"
            opacity="0.92"
          />
          {/* Subtle Big Ben clock face glow */}
          <circle cx="396" cy="64" r="4" fill="#ffd166" opacity="0.65" />
          {/* Subtle Shard tip glint */}
          <circle cx="782" cy="14" r="2.2" fill="#94b2ff" opacity="0.7" />
        </svg>

        <div className="fireworks-overlay">
          <span className="eyebrow-clean">United Kingdom Sky · Click Anywhere</span>
          <h2 className="fireworks-title">To an Iconic Year Ahead, {bossName}</h2>
          <p className="fireworks-sub">
            Click anywhere above the United Kingdom skyline to launch fireworks ({burstCount} launched).
          </p>
          <button type="button" className="btn-white" onClick={launchFinale}>
            Launch United Kingdom Finale
          </button>
          <p className="team-signature">
            With love and respect — Aman, Hetanshi, Dhruva &amp; Kushraj · Northons Media, Ahmedabad
          </p>
        </div>
      </div>
    </section>
  );
};
