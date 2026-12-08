import React, { useEffect, useRef, useState } from 'react';
import {
  launchConfetti,
  playBoingSound,
  playFanfareSound,
  playPopSound,
  playStampSound,
} from '../utils/celebration';

interface BirthdayGameModalProps {
  open: boolean;
  soundEnabled: boolean;
  targetScore?: number;
  onClose: () => void;
  onUnlock: () => void;
}

type TargetKind = 'espresso' | 'gold' | 'lotus' | 'parcel' | 'hazard';

interface GameEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: TargetKind;
  points: number;
  label: string;
  quip: string;
  rot: number;
  vRot: number;
  wobbleAmp: number;
  wobbleFreq: number;
  phase: number;
}

interface HitFeedback {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  r: number;
  life: number;
  maxLife: number;
}

const TARGET_SCORE = 200;
const ROUND_SECONDS = 25;
const MAX_LIVES = 3;

const HAZARD_DEFS = [
  { label: 'TINY TWEAK', quip: 'Never tiny! -25' },
  { label: '5-MIN CALL', quip: '47 mins lost! -25' },
  { label: 'COMIC SANS?', quip: 'Eyes hurt! -25' },
  { label: 'MAKE LOGO BIGGER', quip: 'Not today! -25' },
  { label: 'FRIDAY BRIEF', quip: 'Ambush! -25' },
];

const PARCEL_SENDERS = [
  'AMAN CLEARED INBOX +40',
  'HETANSHI RESCUE +40',
  'DHRUVA AIRDROP +40',
  'KUSHRAJ BACKUP +40',
];

const FAIL_ROASTS = [
  'Trapped in a "Quick 5-Minute Call" (Actual duration: 47 mins).',
  'Client asked to "make the logo 10% bigger and pop more."',
  'Someone sent a "final_final_v9_REAL.pdf" right at 5:59 PM.',
  'Ambush by unsolicited Friday revisions — regroup and strike back, Carlos.',
];

export const BirthdayGameModal: React.FC<BirthdayGameModalProps> = ({
  open,
  soundEnabled,
  targetScore = TARGET_SCORE,
  onClose,
  onUnlock,
}) => {
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [phaseState, setPhaseState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [failReason, setFailReason] = useState(FAIL_ROASTS[0]);
  const [shaking, setShaking] = useState(false);
  const [roundKey, setRoundKey] = useState(0);
  const [lastStatus, setLastStatus] = useState(
    'Survive the Revision Storm — score 200 in 25s, Carlos'
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const entitiesRef = useRef<GameEntity[]>([]);
  const hitsRef = useRef<HitFeedback[]>([]);
  const particlesRef = useRef<BurstParticle[]>([]);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const livesRef = useRef(MAX_LIVES);
  const endedRef = useRef(false);
  const startTimeRef = useRef(0);
  const nextIdRef = useRef(1);

  const resetRound = () => {
    scoreRef.current = 0;
    comboRef.current = 0;
    livesRef.current = MAX_LIVES;
    endedRef.current = false;
    startTimeRef.current = performance.now();
    entitiesRef.current = [];
    hitsRef.current = [];
    particlesRef.current = [];
    setScore(0);
    setCombo(0);
    setLives(MAX_LIVES);
    setTimeLeft(ROUND_SECONDS);
    setPhaseState('playing');
    setShaking(false);
    setLastStatus('Survive the Revision Storm — score 200 in 25s, Carlos');
    setRoundKey((k) => k + 1);
  };

  useEffect(() => {
    if (open) resetRound();
  }, [open]);

  // Countdown timer synced cleanly with active round
  useEffect(() => {
    if (!open || phaseState !== 'playing') return;
    const id = setInterval(() => {
      const elapsed = (performance.now() - startTimeRef.current) / 1000;
      const remaining = Math.max(0, Math.ceil(ROUND_SECONDS - elapsed));
      setTimeLeft(remaining);

      if (remaining <= 0 && !endedRef.current) {
        endedRef.current = true;
        setPhaseState('lost');
        setBestScore((b) => Math.max(b, scoreRef.current));
        setFailReason(FAIL_ROASTS[Math.floor(Math.random() * FAIL_ROASTS.length)]);
        playBoingSound(soundEnabled);
      }
    }, 200);
    return () => clearInterval(id);
  }, [open, phaseState, roundKey, soundEnabled]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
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

    const spawnEntity = (w: number, h: number, elapsedSec: number, initial = false) => {
      const escalation = Math.min(1, elapsedSec / ROUND_SECONDS);
      const roll = Math.random();
      let kind: TargetKind = 'espresso';
      let points = 15;
      let r = 21;
      let label = 'ESPRESSO';
      let quip = 'Caffeine +15';

      // Higher trap probability as timer progresses!
      const hazardCutoff = 0.72 - escalation * 0.14;
      if (roll > hazardCutoff) {
        const hz = HAZARD_DEFS[Math.floor(Math.random() * HAZARD_DEFS.length)];
        kind = 'hazard';
        points = -25;
        r = 22;
        label = hz.label;
        quip = hz.quip;
      } else if (roll > hazardCutoff - 0.11) {
        kind = 'parcel';
        points = 40;
        r = 20;
        label = 'AMD → LDN';
        quip = PARCEL_SENDERS[Math.floor(Math.random() * PARCEL_SENDERS.length)];
      } else if (roll > 0.38) {
        kind = 'gold';
        points = 25;
        r = 21;
        label = 'ZERO REVS';
        quip = 'Approved! +25';
      } else if (roll > 0.18) {
        kind = 'lotus';
        points = 20;
        r = 21;
        label = 'VIP PASS';
        quip = 'Smooth +20';
      }

      const margin = r + 36;
      const isParcel = kind === 'parcel' && !initial;
      const fromLeft = Math.random() > 0.5;
      const x = isParcel
        ? fromLeft
          ? -r
          : w + r
        : margin + Math.random() * Math.max(40, w - margin * 2);
      const y = isParcel
        ? h * (0.2 + Math.random() * 0.54)
        : initial
          ? h * (0.25 + Math.random() * 0.56)
          : h + r + Math.random() * 18;

      const speedBoost = 1 + escalation * 0.28;
      const speedX = isParcel
        ? (fromLeft ? 1 : -1) * (2.3 + Math.random() * 1.0)
        : (Math.random() - 0.5) * 0.95 * speedBoost;
      const speedY = isParcel
        ? (Math.random() - 0.5) * 0.5
        : -(1.35 + Math.random() * 0.95) * speedBoost;

      entitiesRef.current.push({
        id: nextIdRef.current++,
        x,
        y,
        vx: speedX,
        vy: speedY,
        r,
        kind,
        points,
        label,
        quip,
        rot: (Math.random() - 0.5) * 0.4,
        vRot: (Math.random() - 0.5) * 0.022,
        wobbleAmp: isParcel ? 0.25 : 0.6 + Math.random() * 0.85,
        wobbleFreq: 0.0028 + Math.random() * 0.0026,
        phase: Math.random() * Math.PI * 2,
      });
    };

    const rect0 = canvas.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      spawnEntity(rect0.width, rect0.height, 0, true);
    }

    let raf = 0;
    let lastSpawn = performance.now();

    const drawTarget = (e: GameEntity) => {
      ctx.save();
      ctx.translate(e.x, e.y);

      ctx.save();
      ctx.rotate(e.rot);

      if (e.kind === 'espresso') {
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, e.r * 1.15);
        g.addColorStop(0, 'rgba(59, 139, 255, 0.35)');
        g.addColorStop(1, 'rgba(59, 139, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-10, -7, 18, 14, [2, 2, 7, 7]);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(10, -1, 4, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
        ctx.strokeStyle = '#94b2ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-4, -10);
        ctx.quadraticCurveTo(-6, -14, -3, -17);
        ctx.moveTo(2, -10);
        ctx.quadraticCurveTo(0, -14, 3, -17);
        ctx.stroke();
      } else if (e.kind === 'gold') {
        ctx.shadowColor = 'rgba(255, 209, 102, 0.65)';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.moveTo(0, -e.r * 0.85);
        ctx.lineTo(e.r * 0.72, 0);
        ctx.lineTo(0, e.r * 0.85);
        ctx.lineTo(-e.r * 0.72, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -e.r * 0.38);
        ctx.lineTo(e.r * 0.3, 0);
        ctx.lineTo(0, e.r * 0.38);
        ctx.lineTo(-e.r * 0.3, 0);
        ctx.closePath();
        ctx.fill();
      } else if (e.kind === 'parcel') {
        ctx.shadowColor = 'rgba(255, 209, 102, 0.85)';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 0.36, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'lotus') {
        ctx.fillStyle = '#d8e9ff';
        for (let p = 0; p < 4; p++) {
          ctx.save();
          ctx.rotate((Math.PI / 2) * p);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(e.r * 0.5, -e.r * 0.5, 0, -e.r * 0.88);
          ctx.quadraticCurveTo(-e.r * 0.5, -e.r * 0.5, 0, 0);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#1d62fc';
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(239, 71, 111, 0.96)';
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const ang = -Math.PI / 2 + (k * Math.PI * 2) / 3;
          const px = Math.cos(ang) * (e.r * 0.88);
          const py = Math.sin(ang) * (e.r * 0.88);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -e.r * 0.28);
        ctx.lineTo(0, e.r * 0.12);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, e.r * 0.32, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle =
        e.kind === 'hazard'
          ? '#ff9ebb'
          : e.kind === 'gold' || e.kind === 'parcel'
            ? '#ffd166'
            : '#d8e9ff';
      ctx.fillText(e.label, 0, e.r + 13);

      ctx.restore();
    };

    const tick = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const elapsedSec = (now - startTimeRef.current) / 1000;
      const spawnInterval = Math.max(380, 560 - elapsedSec * 6);

      ctx.clearRect(0, 0, w, h);

      if (!endedRef.current && now - lastSpawn > spawnInterval && entitiesRef.current.length < 13) {
        spawnEntity(w, h, elapsedSec, false);
        lastSpawn = now;
      }

      const list = entitiesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const e = list[i];
        const wave = Math.sin(now * e.wobbleFreq + e.phase) * e.wobbleAmp;
        e.x += e.vx + wave;
        e.y += e.vy;
        e.rot += e.vRot;

        if (e.kind !== 'parcel' && (e.x < e.r + 18 || e.x > w - e.r - 18)) {
          e.vx *= -1;
          e.x = Math.max(e.r + 18, Math.min(w - e.r - 18, e.x));
        }
        if (
          e.y < -e.r - 36 ||
          (e.kind === 'parcel' && (e.x < -e.r - 45 || e.x > w + e.r + 45))
        ) {
          list.splice(i, 1);
          continue;
        }
        drawTarget(e);
      }

      const parts = particlesRef.current;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (alpha <= 0) {
          parts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const hits = hitsRef.current;
      for (let i = hits.length - 1; i >= 0; i--) {
        const hf = hits[i];
        hf.life += 1;
        hf.y -= 1.3;
        const alpha = Math.max(0, 1 - hf.life / 40);
        if (alpha <= 0) {
          hits.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 15px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = hf.color;
        ctx.fillText(hf.text, hf.x, hf.y);
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [open, roundKey]);

  if (!open) return null;

  const spawnBurst = (x: number, y: number, color: string) => {
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const spd = 1.8 + Math.random() * 3.8;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 2 === 0 ? color : '#ffffff',
        r: 2 + Math.random() * 2.2,
        life: 0,
        maxLife: 24 + Math.random() * 14,
      });
    }
  };

  const handleCanvasTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (endedRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const list = entitiesRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const ent = list[i];
      const dist = Math.hypot(px - ent.x, py - ent.y);
      if (dist <= ent.r + 14) {
        list.splice(i, 1);

        if (ent.kind === 'hazard') {
          playBoingSound(soundEnabled);
          comboRef.current = 0;
          setCombo(0);
          scoreRef.current = Math.max(0, scoreRef.current + ent.points);
          setScore(scoreRef.current);
          livesRef.current = Math.max(0, livesRef.current - 1);
          setLives(livesRef.current);
          setShaking(true);
          setTimeout(() => setShaking(false), 200);

          spawnBurst(ent.x, ent.y, '#ef476f');
          hitsRef.current.push({
            x: ent.x,
            y: ent.y,
            text: ent.quip,
            color: '#ff9ebb',
            life: 0,
          });

          if (livesRef.current <= 0) {
            endedRef.current = true;
            setPhaseState('lost');
            setBestScore((b) => Math.max(b, scoreRef.current));
            setFailReason(FAIL_ROASTS[Math.floor(Math.random() * FAIL_ROASTS.length)]);
            setLastStatus('3 traps hit — client revisions overwhelmed the studio');
          } else {
            setLastStatus(
              `Trap hit (${ent.label}) — ${livesRef.current} ${livesRef.current === 1 ? 'life' : 'lives'} left, Carlos`
            );
          }
        } else {
          comboRef.current += 1;
          setCombo(comboRef.current);
          const bonus = comboRef.current >= 3 ? 10 : 0;
          const gained = ent.points + bonus;
          scoreRef.current += gained;
          setScore(scoreRef.current);

          const isGold = ent.kind === 'gold' || ent.kind === 'parcel';
          spawnBurst(ent.x, ent.y, isGold ? '#ffd166' : '#3b8bff');
          hitsRef.current.push({
            x: ent.x,
            y: ent.y,
            text: bonus > 0 ? `${ent.quip} (+10)` : ent.quip,
            color: isGold ? '#ffd166' : '#ffffff',
            life: 0,
          });

          // Team parcel clears all active crimson traps on screen!
          if (ent.kind === 'parcel') {
            playStampSound(soundEnabled);
            let cleared = 0;
            for (let j = list.length - 1; j >= 0; j--) {
              if (list[j].kind === 'hazard') {
                spawnBurst(list[j].x, list[j].y, '#94b2ff');
                list.splice(j, 1);
                cleared += 1;
              }
            }
            setLastStatus(
              cleared > 0
                ? `${ent.quip} — wiped ${cleared} client trap${cleared === 1 ? '' : 's'}!`
                : ent.quip
            );
          } else {
            playPopSound(soundEnabled);
            if (scoreRef.current >= 140) {
              setLastStatus('Closing in on 200 — sprint finish, Carlos');
            } else if (scoreRef.current >= 70) {
              setLastStatus('Deadline chaos rising — stay sharp, Carlos');
            }
          }

          if (scoreRef.current >= targetScore && !endedRef.current) {
            endedRef.current = true;
            setPhaseState('won');
            setBestScore((b) => Math.max(b, scoreRef.current));
            setLastStatus('Target cleared — Supreme Founder Reflexes unlocked');
            playFanfareSound(soundEnabled);
            launchConfetti(0.5, 0.45, 135);
            onUnlock();
          }
        }
        return;
      }
    }
  };

  const progressPct = Math.min(100, Math.round((score / targetScore) * 100));

  return (
    <div
      className="game-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Birthday Unlock Challenge"
    >
      <div className={`game-shell ${shaking ? 'is-shaking' : ''}`}>
        <div className="game-top">
          <div className="game-score-block">
            <span className="game-kicker">{lastStatus}</span>
            <div className="game-score-line">
              <span className="game-score-num">
                {score} / {targetScore}
              </span>
              {combo >= 2 && phaseState === 'playing' && (
                <span className="game-combo">{combo}× Streak</span>
              )}
            </div>
            <div className="game-progress-track" aria-hidden="true">
              <div
                className="game-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="game-hud-right">
            <div className="game-stat-col">
              <span className="game-stat-label">Time</span>
              <span className={`game-stat-val ${timeLeft <= 6 && phaseState === 'playing' ? 'is-urgent' : ''}`}>
                {timeLeft}s
              </span>
            </div>
            <div className="game-stat-col">
              <span className="game-stat-label">Shields</span>
              <div className="game-lives" aria-label={`${lives} of ${MAX_LIVES} shields remaining`}>
                {Array.from({ length: MAX_LIVES }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`life-dot ${idx < lives ? 'is-alive' : 'is-lost'}`}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              className="game-close-btn"
              onClick={onClose}
              aria-label="Close challenge"
            >
              ×
            </button>
          </div>
        </div>

        <div className="game-arena">
          <canvas
            ref={canvasRef}
            className="game-canvas"
            onPointerDown={handleCanvasTap}
          />

          {phaseState === 'won' && (
            <div className="game-win-overlay">
              <span className="eyebrow-clean">
                Master of Zero Revisions · {score} Points
              </span>
              <h2 className="game-win-title">Tribute Unlocked, Carlos</h2>
              <p className="game-win-sub">
                You dodged the revision storm with {timeLeft}s to spare. The full Northons Media birthday experience is open.
              </p>
              <button type="button" className="btn-white" onClick={onClose}>
                Enter the Tribute
              </button>
            </div>
          )}

          {phaseState === 'lost' && (
            <div className="game-win-overlay game-fail-overlay">
              <span className="eyebrow-clean">
                Mission Intercepted · Score {score} (Best {bestScore})
              </span>
              <h2 className="game-win-title">Revisions Caught Up, Carlos</h2>
              <p className="game-win-sub">{failReason}</p>
              <button type="button" className="btn-white" onClick={resetRound}>
                Retry Challenge
              </button>
            </div>
          )}
        </div>

        {phaseState === 'playing' && (
          <p className="game-legend">
            Hit {targetScore} in {ROUND_SECONDS}s: Espresso (+15), VIP (+20), Zero Revs (+25), AMD→LDN (+40 clears traps). 3 crimson traps or 0s ends the round.
          </p>
        )}
      </div>
    </div>
  );
};
