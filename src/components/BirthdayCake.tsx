import React, { useState } from 'react';
import {
  launchConfetti,
  playBlowSound,
  playFanfareSound,
  playPopSound,
} from '../utils/celebration';

interface BirthdayCakeProps {
  bossName: string;
  soundEnabled: boolean;
}

const CANDLES = [
  { id: 0, x: 112, y: 82, stripe: '#ffd166' },
  { id: 1, x: 146, y: 74, stripe: '#94b2ff' },
  { id: 2, x: 180, y: 69, stripe: '#68e1fd' },
  { id: 3, x: 214, y: 74, stripe: '#ffd166' },
  { id: 4, x: 248, y: 82, stripe: '#a8b4ff' },
];

const BOSS_FORTUNES = [
  'Wish sealed: effortless wins across the United Kingdom and Ahmedabad all year long.',
  'Wish sealed: every bold pitch lands gold and every espresso hits peak perfection.',
  'Wish sealed: clear skies over the Thames, bold creativity, and unforgettable milestones.',
  'Wish sealed: zero unexpected revisions and a year of pure momentum for Northons Media.',
];

export const BirthdayCake: React.FC<BirthdayCakeProps> = ({
  bossName,
  soundEnabled,
}) => {
  const [lit, setLit] = useState<boolean[]>([true, true, true, true, true]);
  const [wishIdx, setWishIdx] = useState(0);
  const [wishRevealed, setWishRevealed] = useState(false);

  const litCount = lit.filter(Boolean).length;
  const allOut = litCount === 0;

  const celebrateAllOut = () => {
    setWishRevealed(true);
    setWishIdx((prev) => (prev + 1) % BOSS_FORTUNES.length);
    launchConfetti(0.5, 0.5, 115);
    playFanfareSound(soundEnabled);
  };

  const blowCandle = (idx: number) => {
    if (!lit[idx]) return;
    playBlowSound(soundEnabled);
    const next = [...lit];
    next[idx] = false;
    setLit(next);

    if (next.every((c) => !c)) {
      setTimeout(celebrateAllOut, 220);
    }
  };

  const blowAll = () => {
    if (allOut) return;
    playBlowSound(soundEnabled);
    setLit([false, false, false, false, false]);
    setTimeout(celebrateAllOut, 240);
  };

  const relight = () => {
    playPopSound(soundEnabled);
    setLit([true, true, true, true, true]);
    setWishRevealed(false);
  };

  return (
    <section className="section-block cake-section" id="cake">
      <div className="section-inner cake-layout">
        <div className="cake-copy">
          <h2 className="section-title">Make a Birthday Wish, {bossName}</h2>
          <p className="section-subtitle">
            {allOut
              ? 'All candles blown out! Your birthday wish is officially sealed in the stars.'
              : `Tap each flame to blow it out (${litCount} ${litCount === 1 ? 'candle' : 'candles'} glowing), or blow them all out at once.`}
          </p>

          <div className="cake-actions">
            {!allOut ? (
              <button type="button" className="btn-primary" onClick={blowAll}>
                Blow Out All Candles
              </button>
            ) : (
              <button type="button" className="btn-primary" onClick={relight}>
                Relight Candles &amp; Wish Again
              </button>
            )}
          </div>

          {wishRevealed && (
            <div className="wish-banner" role="status" aria-live="polite">
              <span className="wish-line">{BOSS_FORTUNES[wishIdx]}</span>
            </div>
          )}
        </div>

        <div className="cake-visual">
          <svg
            viewBox="0 0 360 280"
            className="cake-svg"
            role="img"
            aria-label="Interactive birthday cake with clickable candles"
          >
            <defs>
              <radialGradient id="cake-glow" cx="180" cy="110" r="150" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={allOut ? '#2b7eff' : '#ffd166'} stopOpacity={allOut ? '0.24' : '0.32'} />
                <stop offset="100%" stopColor="#00014d" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="tier-top" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b8bff" />
                <stop offset="100%" stopColor="#144ce0" />
              </linearGradient>
              <linearGradient id="tier-bottom" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1d5ef6" />
                <stop offset="100%" stopColor="#0929a8" />
              </linearGradient>
              <linearGradient id="icing-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#eef5ff" />
                <stop offset="100%" stopColor="#a8c8ff" />
              </linearGradient>
              <linearGradient id="plate-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#14329a" />
                <stop offset="50%" stopColor="#5c94ff" />
                <stop offset="100%" stopColor="#14329a" />
              </linearGradient>
            </defs>

            <circle cx="180" cy="125" r="145" fill="url(#cake-glow)" />
            <ellipse cx="180" cy="242" rx="146" ry="18" fill="url(#plate-grad)" opacity="0.85" />
            <ellipse cx="180" cy="238" rx="136" ry="13" fill="#081668" />

            <rect x="64" y="164" width="232" height="72" rx="16" fill="url(#tier-bottom)" />
            <path
              d="M64 172 C64 164, 72 162, 82 162 L278 162 C288 162, 296 164, 296 172 L296 184 C282 194, 270 176, 256 186 C242 196, 228 176, 214 186 C200 196, 186 176, 172 186 C158 196, 144 176, 130 186 C116 196, 102 176, 88 186 C76 194, 68 186, 64 182 Z"
              fill="url(#icing-grad)"
            />

            <rect x="92" y="106" width="176" height="62" rx="14" fill="url(#tier-top)" />
            <path
              d="M92 114 C92 106, 100 104, 110 104 L250 104 C260 104, 268 106, 268 114 L268 124 C256 134, 246 116, 234 126 C222 136, 210 116, 198 126 C186 136, 174 116, 162 126 C150 136, 138 116, 126 126 C114 134, 102 118, 92 124 Z"
              fill="url(#icing-grad)"
            />

            <circle cx="118" cy="210" r="3.5" fill="#ffd166" />
            <circle cx="152" cy="220" r="3" fill="#94b2ff" />
            <circle cx="184" cy="208" r="4" fill="#ffd166" />
            <circle cx="218" cy="220" r="3" fill="#68e1fd" />
            <circle cx="248" cy="208" r="3.5" fill="#ffd166" />
            <circle cx="136" cy="148" r="3" fill="#ffd166" />
            <circle cx="180" cy="150" r="3.5" fill="#eef5ff" />
            <circle cx="226" cy="146" r="3" fill="#ffd166" />

            {CANDLES.map((c, idx) => {
              const isLit = lit[idx];
              return (
                <g
                  key={c.id}
                  className={`candle-group ${isLit ? 'is-lit' : 'is-out'}`}
                  onClick={() => blowCandle(idx)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Candle ${idx + 1}, ${isLit ? 'lit, click to blow out' : 'blown out'}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      blowCandle(idx);
                    }
                  }}
                >
                  <rect x={c.x - 16} y={c.y - 38} width="32" height="72" fill="transparent" />
                  <rect x={c.x - 5.5} y={c.y} width="11" height="32" rx="3" fill="#eef5ff" />
                  <rect x={c.x - 5.5} y={c.y + 8} width="11" height="5" fill={c.stripe} opacity="0.9" />
                  <rect x={c.x - 5.5} y={c.y + 19} width="11" height="5" fill={c.stripe} opacity="0.9" />
                  <line x1={c.x} y1={c.y} x2={c.x} y2={c.y - 7} stroke="#7892cc" strokeWidth="1.8" />

                  {isLit ? (
                    <g className="candle-flame">
                      <circle cx={c.x} cy={c.y - 16} r="13" fill="#ffd166" opacity="0.28" />
                      <path
                        d={`M ${c.x} ${c.y - 29} C ${c.x + 8} ${c.y - 19}, ${c.x + 7} ${c.y - 7}, ${c.x} ${c.y - 7} C ${c.x - 7} ${c.y - 7}, ${c.x - 8} ${c.y - 19}, ${c.x} ${c.y - 29} Z`}
                        fill="#ff9f1c"
                      />
                      <path
                        d={`M ${c.x} ${c.y - 23} C ${c.x + 4} ${c.y - 16}, ${c.x + 3.5} ${c.y - 9}, ${c.x} ${c.y - 9} C ${c.x - 3.5} ${c.y - 9}, ${c.x - 4} ${c.y - 16}, ${c.x} ${c.y - 23} Z`}
                        fill="#fff3b0"
                      />
                    </g>
                  ) : (
                    <g className="candle-smoke">
                      <path
                        d={`M ${c.x} ${c.y - 8} Q ${c.x - 5} ${c.y - 18}, ${c.x + 2} ${c.y - 28} T ${c.x - 2} ${c.y - 40}`}
                        fill="none"
                        stroke="#a8c8ff"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
};
