import React, { useRef, useState } from 'react';
import {
  launchConfetti,
  playFanfareSound,
  playStampSound,
} from '../utils/celebration';

interface BossPlaygroundProps {
  bossName: string;
  soundEnabled: boolean;
  crownUnlocked: boolean;
  onUnlockCrown: () => void;
}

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
    subtitle: 'Boss Level Unlocked',
    image: '/gifts/aman-gift.jpg',
    caption: 'Boss Level Unlocked! Wishing you endless caffeine and big wins — from Aman.',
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
    subtitle: 'Live Birthday Performance',
    image: '/gifts/kushraj-gift.jpg',
    caption: 'Who needs a wrapped box when Kushraj can dance for you, Carlos!',
  },
];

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
  const [openedGifts, setOpenedGifts] = useState<Record<string, boolean>>({});
  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const [boxStage, setBoxStage] = useState<'opening' | 'revealed'>('opening');
  const giftTimerRef = useRef<number | null>(null);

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

    giftTimerRef.current = window.setTimeout(() => {
      setBoxStage('revealed');
      playFanfareSound(soundEnabled);
      launchConfetti(0.5, 0.45, 95);
    }, 580);
  };

  const closeGiftModal = () => {
    if (giftTimerRef.current !== null) {
      window.clearTimeout(giftTimerRef.current);
      giftTimerRef.current = null;
    }
    setActiveGift(null);
  };

  return (
    <section className="section-block playground-section" id="vip">
      <div className="section-inner">
        <div className="section-head">
          <span className="eyebrow-clean">Team Surprises</span>
          <h2 className="section-title">Unwrap Your Gifts, {bossName}</h2>
          <p className="section-subtitle">
            Tap any gift box from Aman, Hetanshi, Dhruva &amp; Kushraj to open your surprise.
          </p>
        </div>

        {/* 4 Unwrappable Teammate Gifts */}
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
