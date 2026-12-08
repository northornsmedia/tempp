import React, { useRef, useState } from 'react';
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
  'Strict Birthday Moratorium',
  'Zero Feedback Loops Today',
  'United Kingdom HQ Closed for Cake',
  'Inbox Locked for 24 Hours',
];

const GIFTS = [
  {
    id: 'crown',
    label: 'First Edition',
    title: 'Royal Crest Mode',
    desc: 'Activates the custom golden Northons crest across your hero tribute.',
  },
  {
    id: 'chill',
    label: 'Second Edition',
    title: '24-Hour Off-Grid Pass',
    desc: 'Zero urgent pings from Ahmedabad. Full permission to unplug in the United Kingdom.',
  },
  {
    id: 'luck',
    label: 'Third Edition',
    title: 'Studio Momentum',
    desc: 'Every pitch lands, every edit flows, and every deadline feels effortless.',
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

function GiftSvg({ id, open }: { id: string; open: boolean }) {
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
  if (id === 'crown') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 18h18M4 15l2-9 6 5 6-5 2 9H4z" />
      </svg>
    );
  }
  if (id === 'chill') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3a9 9 0 1 0 9 9" />
        <path d="M12 7v5l3 3" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15 9 22 9.5 16.5 14.5 18 21.5 12 17.8 6 21.5 7.5 14.5 2 9.5 9 9" />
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
  const [statusLine, setStatusLine] = useState(
    `Studio controls unlocked for ${bossName} — tap any tile below.`
  );
  const [dodge, setDodge] = useState({
    escaped: false,
    x: 24,
    y: 120,
    quipIdx: 0,
  });
  const dodgeBtnRef = useRef<HTMLButtonElement | null>(null);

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

  const openGift = (id: string) => {
    if (openedGifts[id]) return;
    playStampSound(soundEnabled);
    launchConfetti(0.5, 0.62, 55);
    setOpenedGifts((prev) => ({ ...prev, [id]: true }));
    if (id === 'crown' && !crownUnlocked) {
      onUnlockCrown();
    }
    const found = GIFTS.find((g) => g.id === id);
    if (found) {
      setStatusLine(`Unlocked ${found.title} — ${found.desc}`);
    }
  };

  const triggerDodge = () => {
    playBoingSound(soundEnabled);
    const rect = dodgeBtnRef.current?.getBoundingClientRect();
    const bw = Math.max(rect?.width ?? 230, 230);
    const bh = Math.max(rect?.height ?? 46, 46);
    const minX = 20;
    const maxX = Math.max(minX, window.innerWidth - bw - 20);
    const minY = 78;
    const maxY = Math.max(minY, window.innerHeight - bh - 24);

    const curX = rect?.left ?? dodge.x;
    const curY = rect?.top ?? dodge.y;

    let bestX = minX;
    let bestY = minY;
    let bestDist = -1;
    for (let attempt = 0; attempt < 8; attempt++) {
      const cx = Math.round(minX + Math.random() * (maxX - minX));
      const cy = Math.round(minY + Math.random() * (maxY - minY));
      const dist = Math.hypot(cx - curX, cy - curY);
      if (dist > bestDist) {
        bestDist = dist;
        bestX = cx;
        bestY = cy;
      }
      if (dist >= 200) break;
    }

    const nextQuip = (dodge.quipIdx + 1) % DODGE_QUIPS.length;
    setDodge({ escaped: true, x: bestX, y: bestY, quipIdx: nextQuip });
    setStatusLine(DODGE_QUIPS[nextQuip]);
  };

  const resetDodge = () => {
    setDodge({ escaped: false, x: 24, y: 120, quipIdx: 0 });
    setStatusLine('Revisions Inbox returned — still locked for your birthday, Carlos.');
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

        {/* Playful Full-Screen Dodging Button */}
        <div className="danger-zone">
          <span className="danger-note">
            {dodge.escaped
              ? 'Revisions Inbox is currently fleeing across your whole screen.'
              : 'Birthday protocol active — try clicking or hovering this:'}
          </span>
          {dodge.escaped && (
            <button type="button" className="btn-recall" onClick={resetDodge}>
              Call It Back
            </button>
          )}
          <button
            ref={dodgeBtnRef}
            type="button"
            className={`btn-danger-dodge ${dodge.escaped ? 'is-roaming' : ''}`}
            onMouseEnter={triggerDodge}
            onClick={triggerDodge}
            style={
              dodge.escaped
                ? { left: `${dodge.x}px`, top: `${dodge.y}px` }
                : undefined
            }
          >
            {DODGE_QUIPS[dodge.quipIdx]}
          </button>
        </div>

        {/* 3 Unwrappable Borderless Gifts */}
        <div className="awards-wrap">
          <h3 className="awards-heading">Unwrap Your Editions</h3>
          <div className="gifts-grid">
            {GIFTS.map((gift) => {
              const isOpen = !!openedGifts[gift.id];
              return (
                <button
                  key={gift.id}
                  type="button"
                  className={`gift-box ${isOpen ? 'is-unwrapped' : ''}`}
                  onClick={() => openGift(gift.id)}
                  aria-pressed={isOpen}
                >
                  <span className="gift-icon">
                    <GiftSvg id={gift.id} open={isOpen} />
                  </span>
                  <span className="gift-title">{isOpen ? gift.title : gift.label}</span>
                  {isOpen ? (
                    <span className="gift-desc">{gift.desc}</span>
                  ) : (
                    <span className="gift-cta">Tap to unwrap</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
