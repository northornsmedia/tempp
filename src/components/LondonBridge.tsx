import React, { useEffect, useState } from 'react';
import {
  launchConfetti,
  playFireworkSound,
  playPopSound,
} from '../utils/celebration';

interface LondonBridgeProps {
  bossName: string;
  soundEnabled: boolean;
}

const TEAM_SENDERS = [
  {
    name: 'Aman',
    note: 'Creative signal landed in the United Kingdom — wishing you a sharp, effortless year ahead, Carlos.',
  },
  {
    name: 'Hetanshi',
    note: 'Transmitted from Ahmedabad — thank you for raising the bar every single day, Carlos.',
  },
  {
    name: 'Dhruva',
    note: 'Express pulse arrived in the United Kingdom — zero revisions allowed today, Carlos.',
  },
  {
    name: 'Kushraj',
    note: '7,202 km covered in 0.8 seconds — raising a birthday toast to you from India, Carlos.',
  },
];

function formatCityTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

export const LondonBridge: React.FC<LondonBridgeProps> = ({
  bossName,
  soundEnabled,
}) => {
  const [londonTime, setLondonTime] = useState(() =>
    formatCityTime('Europe/London')
  );
  const [amdTime, setAmdTime] = useState(() =>
    formatCityTime('Asia/Kolkata')
  );
  const [activeSenderIdx, setActiveSenderIdx] = useState<number>(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [arrivedCount, setArrivedCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setLondonTime(formatCityTime('Europe/London'));
      setAmdTime(formatCityTime('Asia/Kolkata'));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const sendPulse = (idx: number) => {
    setActiveSenderIdx(idx);
    setPulseKey((k) => k + 1);
    playPopSound(soundEnabled);

    setTimeout(() => {
      setArrivedCount((c) => c + 1);
      playFireworkSound(soundEnabled);
      launchConfetti(0.28, 0.45, 42);
    }, 680);
  };

  return (
    <section className="section-block bridge-section" id="bridge">
      <div className="section-inner">
        <div className="bridge-header">
          <div className="bridge-title-group">
            <span className="eyebrow-clean">Northons Media · Live Link</span>
            <h2 className="section-title">Ahmedabad to United Kingdom</h2>
            <p className="section-subtitle">
              7,202 kilometres apart, celebrating on one frequency. Select anyone on the team to fire a live birthday pulse straight to {bossName} in the United Kingdom.
            </p>
          </div>

          <div className="city-clocks">
            <div className="city-clock">
              <span className="city-label">United Kingdom</span>
              <span className="city-time">{londonTime}</span>
            </div>
            <div className="city-divider" aria-hidden="true" />
            <div className="city-clock">
              <span className="city-label">Ahmedabad · IN</span>
              <span className="city-time">{amdTime}</span>
            </div>
          </div>
        </div>

        {/* SVG Flight Arc Visualization */}
        <div className="bridge-stage">
          <svg
            viewBox="0 0 880 280"
            className="bridge-svg"
            role="img"
            aria-label="Interactive animated signal arc from Ahmedabad to United Kingdom"
          >
            <defs>
              <linearGradient id="arc-grad" x1="1" y1="0" x2="0" y2="0">
                <stop offset="0%" stopColor="#3b8bff" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#94b2ff" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#ffd166" stopOpacity="0.95" />
              </linearGradient>
              <radialGradient id="london-glow" cx="160" cy="128" r="95" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffd166" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#00014d" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="amd-glow" cx="720" cy="196" r="85" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3b8bff" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#00014d" stopOpacity="0" />
              </radialGradient>
              <clipPath id="london-carlos-clip">
                <circle cx="160" cy="128" r="18" />
              </clipPath>
            </defs>

            {/* Subtle latitude/longitude arcs */}
            <path
              d="M40 230 Q440 160 840 230"
              fill="none"
              stroke="rgba(148,178,255,0.08)"
              strokeWidth="1"
            />
            <path
              d="M60 170 Q440 90 820 170"
              fill="none"
              stroke="rgba(148,178,255,0.07)"
              strokeWidth="1"
            />
            <path
              d="M90 110 Q440 30 790 110"
              fill="none"
              stroke="rgba(148,178,255,0.06)"
              strokeWidth="1"
            />

            <circle cx="160" cy="128" r="95" fill="url(#london-glow)" />
            <circle cx="720" cy="196" r="85" fill="url(#amd-glow)" />

            {/* Base dashed flight path */}
            <path
              d="M720 196 Q440 18 160 128"
              fill="none"
              stroke="rgba(148,178,255,0.22)"
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />

            {/* Illuminated arc */}
            <path
              key={`arc-${pulseKey}`}
              d="M720 196 Q440 18 160 128"
              fill="none"
              stroke="url(#arc-grad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              className={pulseKey > 0 ? 'arc-travel' : ''}
            />

            {/* London arrival ripple */}
            {pulseKey > 0 && (
              <circle
                key={`ripple-${pulseKey}`}
                cx="160"
                cy="128"
                r="18"
                fill="none"
                stroke="#ffd166"
                strokeWidth="2"
                className="london-ripple"
              />
            )}

            {/* London Node with Carlos's portrait */}
            <circle cx="160" cy="128" r="24" fill="#ffffff" opacity="0.16" />
            <circle cx="160" cy="128" r="20" fill="#ffd166" opacity="0.35" />
            <image
              href="/carlos.jpg"
              x="142"
              y="108"
              width="36"
              height="38"
              preserveAspectRatio="xMidYMin slice"
              clipPath="url(#london-carlos-clip)"
            />
            <text x="160" y="92" textAnchor="middle" className="map-city-title">
              UNITED KINGDOM
            </text>
            <text x="160" y="174" textAnchor="middle" className="map-city-sub">
              {bossName}
            </text>

            {/* Distance callout */}
            <text x="440" y="64" textAnchor="middle" className="map-distance">
              7,202 KM · IST → GMT
            </text>

            {/* Ahmedabad Node */}
            <circle cx="720" cy="196" r="6" fill="#94b2ff" />
            <circle cx="720" cy="196" r="14" fill="#3b8bff" opacity="0.24" />
            <text x="720" y="166" textAnchor="middle" className="map-city-title">
              AHMEDABAD
            </text>
            <text x="720" y="226" textAnchor="middle" className="map-city-sub">
              Northons Media Studio
            </text>
          </svg>

          {/* Team Pulse Triggers (no borders, no pills, no emojis) */}
          <div className="pulse-row">
            {TEAM_SENDERS.map((member, idx) => (
              <button
                key={member.name}
                type="button"
                className={`pulse-sender ${
                  activeSenderIdx === idx && pulseKey > 0 ? 'is-active' : ''
                }`}
                onClick={() => sendPulse(idx)}
              >
                <span className="sender-dot" aria-hidden="true" />
                <span>Send from {member.name}</span>
              </button>
            ))}
          </div>

          <div className="bridge-readout" role="status" aria-live="polite">
            {pulseKey > 0
              ? `${TEAM_SENDERS[activeSenderIdx].note} (${arrivedCount} signal${arrivedCount === 1 ? '' : 's'} received in the United Kingdom)`
              : 'Tap any name above to transmit a live birthday signal from Ahmedabad to the United Kingdom.'}
          </div>
        </div>
      </div>
    </section>
  );
};
