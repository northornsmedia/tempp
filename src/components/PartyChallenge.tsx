import React, { useEffect, useRef, useState } from 'react';
import {
  launchConfetti,
  playBoingSound,
  playFanfareSound,
} from '../utils/celebration';

interface PartyChallengeProps {
  bossName: string;
  soundEnabled: boolean;
}

const DODGE_QUIPS = [
  'Catch Me Or You Owe Us A Party',
  'Too Slow — Party Owed!',
  'Nice Try — Catch Me First!',
  'Almost Had It — Party Is On You!',
  'Nope — Still Owe Us A Party!',
];

export const PartyChallenge: React.FC<PartyChallengeProps> = ({
  bossName,
  soundEnabled,
}) => {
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
  const attemptsRef = useRef(0);
  const quipIdxRef = useRef(0);
  const evadeRef = useRef<(cx?: number, cy?: number) => void>(() => {});

  const evadeFrom = (cursorX?: number, cursorY?: number) => {
    const now = performance.now();
    if (now - lastDodgeAtRef.current < 110) return;
    lastDodgeAtRef.current = now;

    playBoingSound(soundEnabled);
    const rect = dodgeBtnRef.current?.getBoundingClientRect();
    const bw = Math.max(rect?.width ?? 290, 290);
    const bh = Math.max(rect?.height ?? 62, 62);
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
      if (dist >= 340) break;
    }

    const nextQuip = (quipIdxRef.current + 1) % DODGE_QUIPS.length;
    const nextAttempts = attemptsRef.current + 1;
    quipIdxRef.current = nextQuip;
    attemptsRef.current = nextAttempts;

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

  // Repel BEFORE the cursor ever reaches the red button (95px force-field)
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const btn = dodgeBtnRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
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
    launchConfetti(0.5, 0.55, 130);
    setDodge({
      escaped: false,
      x: 24,
      y: 120,
      quipIdx: 0,
      attempts: dodge.attempts,
      surrendered: true,
    });
  };

  return (
    <section className="section-block party-finale-section" id="party">
      <div className="section-inner">
        <div className="party-stage-card">
          <img
            src="/party-guard.gif"
            alt=""
            aria-hidden="true"
            className="party-side-cutout party-side-left"
          />
          <img
            src="/party-guard.gif"
            alt=""
            aria-hidden="true"
            className="party-side-cutout party-side-right"
          />

          <div className="party-stage-inner">
            <span className="party-eyebrow">Final Challenge · Northons Media</span>
            <h2 className="party-title">
              Get Your Cursor on the Red Button —{' '}
              <span className="party-title-red">
                Or You Owe Us a Party, {bossName}
              </span>
            </h2>
            <p className="party-sub" role="status" aria-live="polite">
              {dodge.surrendered
                ? `Deal sealed after ${dodge.attempts} misses! ${bossName} officially owes Aman, Hetanshi, Dhruva & Kushraj a grand birthday party.`
                : dodge.escaped
                  ? `${dodge.attempts} miss${dodge.attempts === 1 ? '' : 'es'} so far — keep chasing! It flees across the entire screen before your cursor gets close.`
                  : 'Simple rules: land your cursor on the big red tab below. If you can’t catch it, the birthday party is officially on you!'}
            </p>

            <div className="party-actions">
              <button
                ref={dodgeBtnRef}
                type="button"
                className={`btn-big-red ${dodge.escaped ? 'is-roaming' : ''}`}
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

              {dodge.escaped && dodge.attempts >= 3 && (
                <button
                  type="button"
                  className="btn-white"
                  onClick={acceptPartyBet}
                >
                  Fine, I’ll Give the Party ({dodge.attempts} misses)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
