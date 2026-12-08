import React, { useEffect, useRef, useState } from 'react';
import {
  launchConfetti,
  playBoingSound,
  playFanfareSound,
  playPopSound,
  playStampSound,
} from '../utils/celebration';

interface BossPlaygroundProps {
  bossName: string;
  soundEnabled: boolean;
  crownUnlocked: boolean;
  onUnlockCrown: () => void;
}

const RANK_LEVELS = [
  { threshold: 0, label: 'United Kingdom Founder' },
  { threshold: 40, label: 'Creative Director' },
  { threshold: 80, label: 'Unstoppable Visionary' },
  { threshold: 100, label: 'Northons Sovereign' },
];

const ORACLE_LINES = [
  'Oracle: Northons Media is heading into its biggest, boldest chapter yet under your lead.',
  'Oracle: Today’s birthday cake carries zero calories by United Kingdom & Ahmedabad consensus.',
  'Oracle: Trust your sharpest creative instinct this month — it lands clean.',
  'Oracle: Expect clear skies, smooth launches, and effortless momentum all year.',
];

const DODGE_QUIPS = [
  'Open Revisions Inbox?',
  'Too Slow — Party Owed!',
  'Nice Try — Catch Me First!',
  'Strict Birthday Moratorium',
  'Nope — Still Owe Us A Party!',
];

interface GiftItem {
  id: string;
  sender: string;
  title: string;
  subtitle: string;
  image?: string;
  caption: string;
}

const GIFTS: GiftItem[] = [
  {
    id: 'aman',
    sender: 'Aman',
    title: 'Gift from Aman',
    subtitle: 'Handpicked from Ahmedabad',
    caption: 'Aman’s gift image is on the way — stay tuned!',
  },
  {
    id: 'hetanshi',
    sender: 'Hetanshi',
    title: 'Gift from Hetanshi',
    subtitle: 'Purr-fect Birthday Selfie',
    image: '/gifts/hetanshi-gift.jpg',
    caption: 'Meow, meow! Have a paws-itively amazing birthday, Carlos — from Hetanshi!',
  },
  {
    id: 'dhruva',
    sender: 'Dhruva',
    title: 'Gift from Dhruva',
    subtitle: 'Luxury Sea Edition',
    image: '/gifts/dhruva-gift.jpg',
    caption: 'For Carlos! Smooth sailing and big celebrations ahead — from Dhruva.',
  },
  {
    id: 'kushraj',
    sender: 'Kushraj',
    title: 'Gift from Kushraj',
    subtitle: 'Special birthday drop',
    caption: 'Kushraj’s gift image is on the way — stay tuned!',
  },
];

function IconBolt() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
    </svg>
  );
}

function IconGlass() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 22h8M12 15v7M6 3h12l-1.5 7.5a4.5 4.5 0 0 1-9 0L6 3z" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

function IconCompass() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
    </svg>
  );
}

function GiftSvg({ open }: { open: boolean }) {
  if (!open) {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="8" width="18" height="4" rx="1" />
        <path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" />
        <path d="M12 8c-2.5 0-4-1.5-4-3s1.5-2 2.8-1c.8.6 1.2 2 1.2 4z" />
        <path d="M12 8c2.5 0 4-1.5 4-3s-1.5-2-2.8-1c-.8.6-1.2 2-1.2 4z" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h16v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8z" />
      <path d="M12 12v9" />
      <path d="M2 7l18-3 .8 3.8-18 3z" />
      <polygon points="12 2 13.4 5 16.5 5.4 14.2 7.5 14.8 10.6 12 9 9.2 10.6 9.8 7.5 7.5 5.4 10.6 5" />
    </svg>
  );
}

export const BossPlayground: React.FC<BossPlaygroundProps> = ({
  bossName,
  soundEnabled,
  crownUnlocked,
  onUnlockCrown,
}) => {
  const [aura, setAura] = useState(25);
  const [toasts, setToasts] = useState(0);
  const [zenMode, setZenMode] = useState(false);
  const [oracleIdx, setOracleIdx] = useState(0);
  const [openedGifts, setOpenedGifts] = useState<Record<string, boolean>>({});
  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const [boxStage, setBoxStage] = useState<'opening' | 'revealed'>('opening');
  const giftTimerRef = useRef<number | null>(null);
  const [statusLine, setStatusLine] = useState(
    `Studio controls unlocked for ${bossName} — tap any tile below.`
  );
  const [dodge, setDodge] = useState({
    escaped: false,
    x: 24,
    y: 120,
    quipIdx: 0,
    attempts: 0,
    surrendered: false,
  });
  const dodgeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastDodgeAtRef = useRef(0);

  const currentRank =
    [...RANK_LEVELS].reverse().find((r) => aura >= r.threshold)?.label ?? 'United Kingdom Founder';

  const boostAura = () => {
    playPopSound(soundEnabled);
    setAura((prev) => {
      const next = prev >= 100 ? 25 : Math.min(100, prev + 25);
      if (next === 100) {
        launchConfetti(0.5, 0.48, 85);
        playFanfareSound(soundEnabled);
        setStatusLine(`Peak aura unlocked — ${bossName} at 100% Northons Sovereign energy.`);
      } else {
        launchConfetti(0.35, 0.52, 30);
        setStatusLine(`Founder aura boosted to ${next}%.`);
      }
      return next;
    });
  };

  const clinkToast = () => {
    playPopSound(soundEnabled);
    launchConfetti(0.5, 0.55, 40);
    setToasts((t) => {
      const next = t + 1;
      setStatusLine(`Toast #${next} raised from Ahmedabad to the United Kingdom.`);
      return next;
    });
  };

  const toggleZen = () => {
    playStampSound(soundEnabled);
    setZenMode((prev) => {
      const next = !prev;
      setStatusLine(
        next
          ? 'Sanctuary mode active — zero work pings for the rest of your birthday.'
          : 'Sanctuary mode paused — celebration continues.'
      );
      return next;
    });
  };

  const spinOracle = () => {
    playPopSound(soundEnabled);
    const next = (oracleIdx + 1) % ORACLE_LINES.length;
    setOracleIdx(next);
    setStatusLine(ORACLE_LINES[next]);
  };

  const openGift = (gift: GiftItem) => {
    if (giftTimerRef.current !== null) {
      window.clearTimeout(giftTimerRef.current);
    }
    playStampSound(soundEnabled);
    setOpenedGifts((prev) => ({ ...prev, [gift.id]: true }));
    if (!crownUnlocked) {
      onUnlockCrown();
    }
    setActiveGift(gift);
    setBoxStage('opening');
    setStatusLine(`Opening ${gift.title}...`);

    giftTimerRef.current = window.setTimeout(() => {
      setBoxStage('revealed');
      playFanfareSound(soundEnabled);
      launchConfetti(0.5, 0.45, 95);
      setStatusLine(`Unwrapped ${gift.title} — ${gift.caption}`);
    }, 580);
  };

  const closeGiftModal = () => {
    if (giftTimerRef.current !== null) {
      window.clearTimeout(giftTimerRef.current);
      giftTimerRef.current = null;
    }
    setActiveGift(null);
  };

  const attemptsRef = useRef(0);
  const quipIdxRef = useRef(0);
  const evadeRef = useRef<(cx?: number, cy?: number) => void>(() => {});

  const evadeFrom = (cursorX?: number, cursorY?: number) => {
    const now = performance.now();
    if (now - lastDodgeAtRef.current < 110) return;
    lastDodgeAtRef.current = now;

    playBoingSound(soundEnabled);
    const rect = dodgeBtnRef.current?.getBoundingClientRect();
    const bw = Math.max(rect?.width ?? 230, 230);
    const bh = Math.max(rect?.height ?? 46, 46);
    const minX = 20;
    const maxX = Math.max(minX, window.innerWidth - bw - 20);
    const minY = 78;
    const maxY = Math.max(minY, window.innerHeight - bh - 24);

    const avoidX = cursorX ?? (rect ? rect.left + rect.width / 2 : dodge.x);
    const avoidY = cursorY ?? (rect ? rect.top + rect.height / 2 : dodge.y);

    let bestX = minX;
    let bestY = minY;
    let bestDist = -1;
    for (let attempt = 0; attempt < 12; attempt++) {
      const cx = Math.round(minX + Math.random() * (maxX - minX));
      const cy = Math.round(minY + Math.random() * (maxY - minY));
      const dist = Math.hypot(cx + bw / 2 - avoidX, cy + bh / 2 - avoidY);
      if (dist > bestDist) {
        bestDist = dist;
        bestX = cx;
        bestY = cy;
      }
      if (dist >= 320) break;
    }

    const nextQuip = (quipIdxRef.current + 1) % DODGE_QUIPS.length;
    const nextAttempts = attemptsRef.current + 1;
    quipIdxRef.current = nextQuip;
    attemptsRef.current = nextAttempts;

    setStatusLine(
      `${DODGE_QUIPS[nextQuip]} (${nextAttempts} dodge${nextAttempts === 1 ? '' : 's'})`
    );
    setDodge({
      escaped: true,
      x: bestX,
      y: bestY,
      quipIdx: nextQuip,
      attempts: nextAttempts,
      surrendered: false,
    });
  };

  evadeRef.current = evadeFrom;

  // Repel BEFORE the cursor ever reaches the red tab (within 95px proximity)
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const btn = dodgeBtnRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      // Only trigger when the button is currently visible inside the viewport
      if (rect.bottom < 70 || rect.top > window.innerHeight - 10) return;

      const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
      const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
      const dist = Math.hypot(dx, dy);

      if (dist < 95) {
        evadeRef.current(e.clientX, e.clientY);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const acceptPartyBet = () => {
    playFanfareSound(soundEnabled);
    launchConfetti(0.5, 0.55, 110);
    setDodge({
      escaped: false,
      x: 24,
      y: 120,
      quipIdx: 0,
      attempts: dodge.attempts,
      surrendered: true,
    });
    setStatusLine(
      `Deal sealed! ${bossName} owes Aman, Hetanshi, Dhruva & Kushraj a birthday party.`
    );
  };

  return (
    <section className="section-block playground-section" id="vip">
      <div className="section-inner">
        <div className="section-head">
          <span className="eyebrow-clean">Executive Console</span>
          <h2 className="section-title">Your Personal Suite, Carlos</h2>
          <p className="section-subtitle">
            Every dial here belongs to you today — zero briefs, zero deadlines, full control.
          </p>
        </div>

        {/* Clean Borderless Status Readout */}
        <div className="console-readout" role="status" aria-live="polite">
          <span className="console-dot" aria-hidden="true" />
          <span className="console-text">{statusLine}</span>
        </div>

        {/* Borderless Luminous Tiles */}
        <div className="control-grid">
          <button type="button" className="control-tile" onClick={boostAura}>
            <span className="tile-top">
              <span className="tile-icon">
                <IconBolt />
              </span>
              <span className="tile-metric">{aura}%</span>
            </span>
            <span className="tile-label">Boost Founder Aura</span>
            <span className="tile-hint">{currentRank}</span>
            <div className="meter-track" aria-hidden="true">
              <div className="meter-fill" style={{ width: `${aura}%` }} />
            </div>
          </button>

          <button type="button" className="control-tile" onClick={clinkToast}>
            <span className="tile-top">
              <span className="tile-icon">
                <IconGlass />
              </span>
              <span className="tile-metric">{toasts}</span>
            </span>
            <span className="tile-label">Raise a United Kingdom Toast</span>
            <span className="tile-hint">Tap for confetti &amp; chime</span>
          </button>

          <button
            type="button"
            className={`control-tile ${zenMode ? 'is-active-tile' : ''}`}
            onClick={toggleZen}
            aria-pressed={zenMode}
          >
            <span className="tile-top">
              <span className="tile-icon">
                <IconMoon />
              </span>
              <span className="tile-metric">{zenMode ? 'Active' : 'Ready'}</span>
            </span>
            <span className="tile-label">Sanctuary Mode</span>
            <span className="tile-hint">
              {zenMode ? 'Work noise silenced' : 'Mute all distractions'}
            </span>
          </button>

          <button type="button" className="control-tile" onClick={spinOracle}>
            <span className="tile-top">
              <span className="tile-icon">
                <IconCompass />
              </span>
              <span className="tile-metric">0{oracleIdx + 1}</span>
            </span>
            <span className="tile-label">Northons Oracle</span>
            <span className="tile-hint">Next year-ahead reading</span>
          </button>
        </div>

        {/* Party Challenge: Pre-cursor proximity fleeing button */}
        <div className="danger-zone">
          <span className="danger-note">
            {dodge.surrendered
              ? `Deal sealed after ${dodge.attempts} misses — party officially on ${bossName}!`
              : dodge.escaped
                ? `Party Challenge (${dodge.attempts} misses): catch the red tab or you owe us a party!`
                : 'Party Challenge: get your cursor onto the red tab — if you miss, you owe us a party!'}
          </span>
          {dodge.escaped && dodge.attempts >= 3 && (
            <button type="button" className="btn-recall" onClick={acceptPartyBet}>
              Fine, I’ll Give the Party
            </button>
          )}
          <button
            ref={dodgeBtnRef}
            type="button"
            className={`btn-danger-dodge ${dodge.escaped ? 'is-roaming' : ''}`}
            onMouseEnter={(e) => evadeFrom(e.clientX, e.clientY)}
            onPointerDown={(e) => {
              e.preventDefault();
              evadeFrom(e.clientX, e.clientY);
            }}
            onClick={(e) => evadeFrom(e.clientX, e.clientY)}
            style={
              dodge.escaped
                ? { left: `${dodge.x}px`, top: `${dodge.y}px` }
                : undefined
            }
          >
            {DODGE_QUIPS[dodge.quipIdx]}
          </button>
        </div>

        {/* 4 Unwrappable Teammate Gifts */}
        <div className="awards-wrap">
          <h3 className="awards-heading">Unwrap Your Gifts</h3>
          <div className="gifts-grid gifts-grid-four">
            {GIFTS.map((gift) => {
              const isOpen = !!openedGifts[gift.id];
              return (
                <button
                  key={gift.id}
                  type="button"
                  className={`gift-box ${isOpen ? 'is-unwrapped' : ''}`}
                  onClick={() => openGift(gift)}
                >
                  <span className="gift-icon">
                    <GiftSvg open={isOpen} />
                  </span>
                  <span className="gift-title">{gift.title}</span>
                  <span className="gift-cta">
                    {isOpen ? 'View Gift Again' : 'Tap to unwrap'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Animated Gift Box Image Reveal Modal */}
      {activeGift && (
        <div
          className="gift-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeGift.title}
          onClick={closeGiftModal}
        >
          <div
            className={`gift-modal-card ${boxStage === 'revealed' ? 'is-revealed' : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gift-modal-head">
              <div>
                <span className="eyebrow-clean">{activeGift.subtitle}</span>
                <h3 className="gift-modal-title">{activeGift.title}</h3>
              </div>
              <button
                type="button"
                className="game-close-btn"
                onClick={closeGiftModal}
                aria-label="Close gift"
              >
                ×
              </button>
            </div>

            {boxStage === 'opening' ? (
              <div className="gift-box-stage" aria-live="polite">
                <svg
                  viewBox="0 0 180 180"
                  className="gift-anim-svg"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="gbox-body" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2b7eff" />
                      <stop offset="100%" stopColor="#0a299e" />
                    </linearGradient>
                    <linearGradient id="gbox-lid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b8bff" />
                      <stop offset="100%" stopColor="#144ce0" />
                    </linearGradient>
                  </defs>
                  {/* Gift Box Base */}
                  <g className="gbox-base">
                    <rect x="34" y="78" width="112" height="78" rx="12" fill="url(#gbox-body)" />
                    <rect x="82" y="78" width="16" height="78" fill="#ffd166" />
                  </g>
                  {/* Animated Popping Lid + Bow */}
                  <g className="gbox-lid">
                    <rect x="26" y="54" width="128" height="26" rx="8" fill="url(#gbox-lid)" />
                    <rect x="82" y="54" width="16" height="26" fill="#ffd166" />
                    <path
                      d="M90 54 C70 30, 50 40, 62 54 C72 54, 82 54, 90 54 Z"
                      fill="#ffd166"
                    />
                    <path
                      d="M90 54 C110 30, 130 40, 118 54 C108 54, 98 54, 90 54 Z"
                      fill="#ffd166"
                    />
                  </g>
                </svg>
                <p className="gift-opening-text">Unwrapping {activeGift.title}...</p>
              </div>
            ) : (
              <div className="gift-reveal-stage">
                {activeGift.image ? (
                  <div className="gift-reveal-img-wrap">
                    <img
                      src={activeGift.image}
                      alt={activeGift.title}
                      className="gift-reveal-img"
                    />
                  </div>
                ) : (
                  <div className="gift-placeholder-box">
                    <span className="gift-icon">
                      <GiftSvg open />
                    </span>
                    <p>{activeGift.caption}</p>
                  </div>
                )}
                <p className="gift-reveal-caption">{activeGift.caption}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
