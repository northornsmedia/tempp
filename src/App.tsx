import { useEffect, useMemo, useRef, useState } from 'react';
import { LotusFlower } from './components/LotusFlower';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { GlobalFireworksCanvas } from './components/GlobalFireworksCanvas';
import { BirthdayGameModal } from './components/BirthdayGameModal';
import { LondonBridge } from './components/LondonBridge';
import { BirthdayCake } from './components/BirthdayCake';
import { BossPlayground } from './components/BossPlayground';
import { CardDeal, type DealCard } from './components/CardDeal';
import { OfficeVision } from './components/OfficeVision';
import { FireworksFinale } from './components/FireworksFinale';
import { PartyChallenge } from './components/PartyChallenge';
import {
  launchConfetti,
  playPopSound,
} from './utils/celebration';

const CARLOS_HERO_LINES = [
  'From Aman, Hetanshi, Dhruva & Kushraj in Ahmedabad — celebrating you across 7,202 kilometres in the United Kingdom.',
  'Official Northons Media decree today: zero briefs, zero revisions, pure celebration, Carlos.',
  'Thank you for leading us with vision, calm, and unmistakable taste every single day.',
  'Another trip around the sun — wishing you massive wins across the United Kingdom and effortless joy ahead, Carlos.',
];

function getFounderFullName(): string {
  if (typeof window === 'undefined') return 'Carlos Northon';
  const params = new URLSearchParams(window.location.search);
  return params.get('name')?.trim() || 'Carlos Northon';
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      {muted ? (
        <path d="M22 9l-6 6M16 9l6 6" />
      ) : (
        <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" />
      )}
    </svg>
  );
}

function CrestIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 18h18M4 15l2-9 6 5 6-5 2 9H4z" />
    </svg>
  );
}

function MusicIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

export function App() {
  const [founderName] = useState<string>(getFounderFullName);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [quipIdx, setQuipIdx] = useState(0);
  const [heroPulse, setHeroPulse] = useState(false);
  const [crownUnlocked, setCrownUnlocked] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [gameOpen, setGameOpen] = useState(false);
  const [tributeUnlocked, setTributeUnlocked] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);

  const ensureMusicPlaying = () => {
    const audio = audioRef.current;
    if (!audio || !soundEnabled || userPausedRef.current) return;
    audio.volume = 0.58;
    if (audio.paused) {
      audio.play().catch(() => {});
    }
  };

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      userPausedRef.current = false;
      if (!soundEnabled) setSoundEnabled(true);
      audio.volume = 0.58;
      audio.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      audio.pause();
    }
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      const audio = audioRef.current;
      if (audio) {
        if (!next) {
          audio.pause();
        } else if (!userPausedRef.current) {
          audio.volume = 0.58;
          audio.play().catch(() => {});
        }
      }
      return next;
    });
  };

  // Attempt immediate autoplay on website open; if browser blocks unmuted autoplay,
  // start seamlessly on the very first touch, click, or key press anywhere on the page.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.58;

    let cleaned = false;
    const unlockEvents = ['pointerdown', 'touchstart', 'keydown'] as const;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      unlockEvents.forEach((ev) => window.removeEventListener(ev, onFirstGesture, true));
    };

    const onFirstGesture = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-music-toggle], [data-sound-toggle]')) {
        cleanup();
        return;
      }
      if (!userPausedRef.current && audio.paused) {
        audio.volume = 0.58;
        audio.play().then(cleanup).catch(() => {});
      } else {
        cleanup();
      }
    };

    audio
      .play()
      .then(() => cleanup())
      .catch(() => {
        unlockEvents.forEach((ev) =>
          window.addEventListener(ev, onFirstGesture, { capture: true, passive: true })
        );
      });

    return cleanup;
  }, []);

  useEffect(() => {
    document.title = `Happy Birthday, ${founderName} · Northons Media`;
  }, [founderName]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { rootMargin: '80px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const dealCards = useMemo<DealCard[]>(
    () => [
      {
        label: 'Birthday note from Aman to Carlos',
        content: (
          <div className="deal-card-face">
            <div className="deal-card-top">
              <span className="deal-card-tag">01 · Aman</span>
              <span className="deal-card-city">Ahmedabad</span>
            </div>
            <h3 className="deal-card-title">No Hotfixes Today</h3>
            <p className="deal-card-body">
              Happy Birthday, Sir! Thank you for always backing our wildest builds and keeping the vision sharp. Today’s official status: zero bugs, zero deploys, pure celebration!
            </p>
          </div>
        ),
      },
      {
        label: 'Birthday note from Hetanshi to Carlos',
        content: (
          <div className="deal-card-face deal-card-face--poem">
            <div className="deal-card-top">
              <span className="deal-card-tag">02 · Hetanshi</span>
              <span className="deal-card-city">Ahmedabad</span>
            </div>
            <h3 className="deal-card-title deal-card-title--compact">
              Happy Birthday, Carlos!
            </h3>
            <div className="deal-card-poem">
              <p>
                Meow, meow, hip hip hooray,
                <br />
                Wishing you a truly wonderful birthday!
                <br />
                A brilliant leader with a vision so bright,
                <br />
                May your year ahead bring endless delight.
              </p>
              <p>
                Leave the meetings and emails for now,
                <br />
                Enjoy your cake and take a bow!
                <br />
                Here’s to success, happiness and dreams coming true,
                <br />
                With lots of purrs and birthday wishes just for you!
              </p>
            </div>
            <p className="deal-card-poem-close">
              Have a paws-itively amazing birthday! Meow, meow!
            </p>
          </div>
        ),
      },
      {
        label: 'Birthday note from Dhruva to Carlos',
        content: (
          <div className="deal-card-face">
            <div className="deal-card-top">
              <span className="deal-card-tag">03 · Dhruva</span>
              <span className="deal-card-city">Ahmedabad</span>
            </div>
            <h3 className="deal-card-title">Miles Apart, One Vision</h3>
            <p className="deal-card-body">
              Happy Birthday, Carlos! Hope you have a wonderful time celebrating today. Grateful for everything you do, and wishing you lots of success and all the best for the exciting new chapter ahead!
            </p>
          </div>
        ),
      },
      {
        label: 'Birthday note from Kushraj to Carlos',
        content: (
          <div className="deal-card-face deal-card-face--poem">
            <div className="deal-card-top">
              <span className="deal-card-tag">04 · Kushraj</span>
              <span className="deal-card-city">Ahmedabad</span>
            </div>
            <h3 className="deal-card-title deal-card-title--compact">
              Steady Leadership, Great Year
            </h3>
            <div className="deal-card-body deal-card-body--compact">
              <p>
                Happy birthday, Carlos! Thank you for your steady leadership, clear direction, and support across the team. Wishing you a great day and a strong year ahead.
              </p>
              <p>
                Wishing you a fantastic day filled with good food and a great year ahead.
              </p>
            </div>
          </div>
        ),
      },
    ],
    []
  );

  const handleCelebrateClick = () => {
    setHeroPulse(true);
    setTimeout(() => setHeroPulse(false), 450);
    setQuipIdx((i) => (i + 1) % CARLOS_HERO_LINES.length);
    playPopSound(soundEnabled);
    ensureMusicPlaying();
    setGameOpen(true);
  };

  const handleGameClose = () => {
    setGameOpen(false);
    if (tributeUnlocked) {
      setTimeout(() => {
        document.getElementById('bridge')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  };

  const handleLotusTap = () => {
    setHeroPulse(true);
    setTimeout(() => setHeroPulse(false), 550);
    launchConfetti(0.5, 0.45, 60);
    playPopSound(soundEnabled);
    ensureMusicPlaying();
  };

  return (
    <div className="site-shell">
      <audio
        ref={audioRef}
        src="/happy-birthday-carlos.mp3"
        autoPlay
        loop
        preload="auto"
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
      />
      <ConfettiCanvas />
      <GlobalFireworksCanvas />
      <BirthdayGameModal
        open={gameOpen}
        soundEnabled={soundEnabled}
        targetScore={200}
        onClose={handleGameClose}
        onUnlock={() => setTributeUnlocked(true)}
      />

      {/* Minimal Borderless Top Bar */}
      <header className="top-bar">
        <a href="#hero" className="brand-mark">
          {crownUnlocked && (
            <span className="brand-crest">
              <CrestIcon />
            </span>
          )}
          <span>Northons Media</span>
        </a>

        {tributeUnlocked && (
          <nav className="top-nav" aria-label="Page sections">
            <a href="#bridge">United Kingdom</a>
            <a href="#cake">Wish</a>
            <a href="#vip">Gifts</a>
            <a href="#cards">The Team</a>
            <a href="#office">Together</a>
            <a href="#fireworks">Skyline</a>
          </nav>
        )}

        <div className="top-actions">
          <button
            type="button"
            data-music-toggle="true"
            className={`sound-toggle ${musicPlaying ? 'is-music-live' : ''}`}
            onClick={toggleMusic}
            aria-pressed={musicPlaying}
            title="Play or pause Happy Birthday Carlos song"
          >
            <MusicIcon />
            <span>{musicPlaying ? 'Song Playing' : 'Play Song'}</span>
          </button>
          <button
            type="button"
            data-sound-toggle="true"
            className="sound-toggle"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            title="Toggle celebration sound"
          >
            <SoundIcon muted={!soundEnabled} />
            <span>{soundEnabled ? 'Sound' : 'Muted'}</span>
          </button>
        </div>
      </header>

      {/* HERO STAGE: Animated Blue Lotus (upright on mobile, 90° rotated on desktop) */}
      <section ref={heroRef} className="hero-stage" id="hero">
        <div
          className={`hero-lotus-frame ${heroPulse ? 'is-pulsing' : ''}`}
          onClick={handleLotusTap}
          title="Tap the lotus to bloom"
        >
          <div className={`lotus-stage ${heroVisible ? '' : 'is-paused'}`}>
            <LotusFlower />
          </div>
        </div>

        <div className="hero-scrim" aria-hidden="true" />

        <div className="hero-content">
          <button
            type="button"
            className="hero-portrait-btn"
            onClick={handleCelebrateClick}
            title="Tap to celebrate Carlos"
            aria-label="Portrait of Carlos Northon — tap to launch celebration"
          >
            <img src="/carlos.jpg" alt="Carlos Northon" className="hero-portrait-img" />
          </button>
          <p className="hero-kicker">
            {crownUnlocked
              ? `${founderName} · Royal Crest Edition`
              : `${founderName} · Northons Media · United Kingdom × Ahmedabad`}
          </p>
          <h1 className="hero-title">
            Happy Birthday,
            <span className="hero-name"> Carlos</span>
          </h1>
          <p
            className="hero-quip"
            onClick={() => {
              playPopSound(soundEnabled);
              setQuipIdx((i) => (i + 1) % CARLOS_HERO_LINES.length);
            }}
            title="Click for another tribute"
          >
            {CARLOS_HERO_LINES[quipIdx]}
          </p>

          <div className="hero-cta-row">
            <button type="button" className="btn-white" onClick={handleCelebrateClick}>
              Launch Celebration
            </button>
            {tributeUnlocked && (
              <a href="#bridge" className="btn-ghost">
                Explore the Tribute
              </a>
            )}
          </div>
          {!tributeUnlocked && (
            <p className="hero-lock-hint">
              Score 200 in 25 seconds to survive the Revision Storm and unlock the tribute
            </p>
          )}
        </div>
      </section>

      {tributeUnlocked && (
        <main className="main-flow">
          <LondonBridge bossName="Carlos" soundEnabled={soundEnabled} />
          <BirthdayCake bossName="Carlos" soundEnabled={soundEnabled} />
          <BossPlayground
            bossName="Carlos"
            soundEnabled={soundEnabled}
            crownUnlocked={crownUnlocked}
            onUnlockCrown={() => setCrownUnlocked(true)}
          />
          <CardDeal
            id="cards"
            cards={dealCards}
            columns={2}
            aspect={0.66}
            radius={22}
            length={2.5}
            tint="#1d62fc"
            tintInk="#ffffff"
            curl={88}
            headroom={0.23}
            footroom={0.05}
          >
            <div className="cd-backdrop-header">
              <h2 className="section-title">From the Four of Us, Carlos</h2>
              <p className="cd-backdrop-sub">
                Scroll to deal personal birthday notes from Aman, Hetanshi, Dhruva &amp; Kushraj.
              </p>
            </div>
          </CardDeal>
          <OfficeVision soundEnabled={soundEnabled} />
          <FireworksFinale bossName="Carlos" soundEnabled={soundEnabled} />
          <PartyChallenge bossName="Carlos" soundEnabled={soundEnabled} />
        </main>
      )}
    </div>
  );
}

export default App;
