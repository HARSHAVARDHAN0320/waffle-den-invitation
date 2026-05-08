import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import Lenis from 'lenis';
import confetti from 'canvas-confetti';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FiArrowRight,
  FiHeart,
  FiMusic,
  FiMapPin,
  FiMoon,
  FiScissors,
  FiVolume2,
  FiVolumeX,
} from 'react-icons/fi';
import { GiWaxSeal } from 'react-icons/gi';
import { trackEvent, updateSessionPage } from './firebase';

const pageNames = [
  'Preloader',
  'Hero',
  'Only For You',
  'Story',
  'Envelope',
  'Smile Check',
  'Blush',
  'Heart Game',
  'Ribbon Ceremony',
  'One More Thing',
  'Yes Or No',
  'Yes Accepted',
  'Event Details',
];

const letterLines = [
  'Hey my Sai ❤️',
  'Idi neeku ela anipistundo naku telidu...',
  'kani naa life lo konni beginnings chala special.',
  'And ee new beginning matram...',
  'nee presence tho start avvali anipinchindi ✨',
  'Because honestly,',
  'nuvvu naa life lo eppudu ordinary person kaadu.',
  'Mana madhya enni misunderstandings unna...',
  'nee place naa heart lo matram eppudu special eh ❤️',
  'Anduke nenu start cheyaboye ee Waffle Den journey ni,',
  'nee hands tho open cheyidam anukuntunna 🥺',
  'Nuvvu akada unte...',
  'aa moment inkoncham beautiful aipothundi anipistundi.',
  '📍 Place: Vizag',
  '📅 Opening: Between 20th - 25th May',
  '(Exact date will let you know soon ✨)',
  'Waffle Den opening ki nuvve ravali ❤️',
  'Because honestly...',
  'nee presence aa day ni chala memorable chestundi.',
  'It would genuinely make me happy if you come 🤍',
];

const noMessages = [
  'Enduku ra pandi no antunav 🥺',
  'Odu ra please 😭',
  'Yes chepochu kada ❤️',
  'Nuvvu vaste chala happy untadi ✨',
  'Chief guest no antada 😌',
  'Please ravaliiii 🥺',
  'One chance ivvu ❤️',
  'Poni waffles free ga ista 😌',
  'Opening incomplete aipothadi 🥺',
  'Emotional damage chestunav 😭',
];

const smileMessages = ['Abaddam 😌', 'Konchem navvav kada ❤️', 'Caught you 🤭', 'Smile vachindi kadaa ✨'];

const acceptedLines = [
  'Thank you so much ra ❤️',
  'Naku telusu ra...\nnuvvu vastav ani 🥺✨',
  'You genuinely made me happy ❤️',
  'See you soon Sai (Pandi 😘❤️)',
  'Let’s make this day unforgettable together ✨',
];

function App() {
  const [page, setPage] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const melodyRef = useRef(null);
  const pageRef = useRef(page);

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.6, touchMultiplier: 0.8 });
    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    trackEvent('open');
    const close = () => trackEvent('close', { page: pageNames[pageRef.current] });
    window.addEventListener('beforeunload', close);
    return () => {
      window.removeEventListener('beforeunload', close);
      close();
    };
  }, []);

  useEffect(() => {
    pageRef.current = page;
    updateSessionPage(page, pageNames[page]);
    trackEvent('page_view', { pageIndex: page, page: pageNames[page] });
  }, [page]);

  const playMusic = useCallback(() => {
    if (startRomanticMelody(melodyRef)) {
      setMusicPlaying(true);
    }
  }, []);

  const stopMusic = useCallback(() => {
    stopRomanticMelody(melodyRef);
    setMusicPlaying(false);
  }, []);

  const toggleMusic = useCallback(() => {
    if (musicPlaying) {
      stopMusic();
    } else {
      playMusic();
    }
  }, [musicPlaying, playMusic, stopMusic]);

  useEffect(() => () => stopRomanticMelody(melodyRef), []);

  const next = useCallback(() => setPage((value) => Math.min(value + 1, pageNames.length - 1)), []);
  const goTo = useCallback((index) => setPage(Math.min(index, pageNames.length - 1)), []);

  return (
    <main className="relative min-h-dvh overflow-hidden bg-roseglass text-cocoa">
      <AmbientLayer page={page} />
      {page > 0 && page < pageNames.length - 1 && <StoryProgress current={page} total={pageNames.length - 1} />}
      {page > 0 && (
        <>
          <button className="mute-button" onClick={toggleMusic} aria-label={musicPlaying ? 'Stop song' : 'Play song'}>
            {musicPlaying ? <FiVolume2 /> : <FiVolumeX />}
          </button>
          {!musicPlaying && (
            <button className="music-pill" onClick={playMusic}>
              <FiMusic /> Play song
            </button>
          )}
        </>
      )}
      <motion.section
        key={page}
        className="story-page"
        initial={{ opacity: 0, scale: 1.02, filter: 'blur(14px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      >
      {page === 0 && <Preloader onDone={next} />}
      {page === 1 && <Hero onNext={next} />}
      {page === 2 && <OnlyForYou onNext={next} />}
          {page === 3 && <Story onNext={next} />}
          {page === 4 && <Envelope onNext={next} />}
          {page === 5 && <SmileCheck onNext={next} />}
          {page === 6 && <Blush onNext={next} />}
          {page === 7 && <HeartGame onComplete={() => goTo(8)} />}
          {page === 8 && <RibbonCeremony onComplete={() => goTo(9)} />}
          {page === 9 && <OneMoreThing onNext={next} />}
          {page === 10 && <YesNo onYes={next} />}
          {page === 11 && <YesAccepted onDone={next} />}
          {page === 12 && <EventDetails />}
      </motion.section>
    </main>
  );
}

function StoryProgress({ current, total }) {
  return (
    <div className="story-progress">
      {Array.from({ length: total }).map((_, index) => (
        <span key={index} className="progress-track">
          <motion.span
            className="progress-fill"
            initial={false}
            animate={{ width: index < current ? '100%' : index === current ? '45%' : '0%' }}
            transition={{ duration: 0.7 }}
          />
        </span>
      ))}
    </div>
  );
}

function AmbientLayer({ page }) {
  const particles = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 8 + Math.random() * 9,
        size: 8 + Math.random() * 18,
      })),
    [],
  );
  return (
    <div className={`ambient ambient-${page}`} aria-hidden="true">
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
      <div className="light-leak" />
      {particles.map((p) => (
        <span
          key={p.id}
          className="float-particle"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

function SceneButton({ children, onClick, className = '' }) {
  return (
    <motion.button
      className={`scene-button ${className}`}
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
}

function Preloader({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 6100);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <div className="center-stage">
      <motion.div className="steam" animate={{ y: [-8, -28], opacity: [0, 0.5, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} />
      <motion.p className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        Preparing something special for Sai ❤️
      </motion.p>
      <motion.h1 className="large-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5, duration: 1.1 }}>
        One small moment...
        <span>before a beautiful beginning ✨</span>
      </motion.h1>
      <div className="loading-shell">
        <motion.div className="loading-fill" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 5.6, ease: 'easeInOut' }} />
      </div>
    </div>
  );
}

function Hero({ onNext }) {
  return (
    <div className="center-stage hero-scene">
      <FigureDoodles variant="hero" />
      <motion.div className="waffle-hero" initial={{ scale: 0.8, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 90 }}>
        <WaffleMark />
      </motion.div>
      <motion.h1 className="brand-title" initial={{ letterSpacing: '0.18em', opacity: 0 }} animate={{ letterSpacing: '0.06em', opacity: 1 }}>
        WAFFLE DEN
      </motion.h1>
      <RevealText lines={['Some beginnings deserve special people ❤️', 'and this beginning felt incomplete without you...']} />
      <SceneButton onClick={onNext}>
        Enter Slowly <FiArrowRight />
      </SceneButton>
    </div>
  );
}

function OnlyForYou({ onNext }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="center-stage suspense">
      <FigureDoodles variant="solo" />
      <motion.div className="heart-orbit"><FiHeart /></motion.div>
      <motion.h2 className="large-copy" animate={{ scale: [1, 1.025, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
        This invitation...
        <span>was made only for one person.</span>
      </motion.h2>
      {ready && (
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="stack">
          <p className="soft-line">And you already know who that is ❤️</p>
          <SceneButton onClick={onNext}>Continue ✨</SceneButton>
        </motion.div>
      )}
    </div>
  );
}

function Story({ onNext }) {
  return (
    <div className="story-polaroid">
      <FloatingFrames />
      <div className="center-stage">
        <RevealText
          className="hand-story"
          lines={[
            'Some people become memories...',
            'Some become comfort...',
            'And some become impossible to replace ❤️',
          ]}
          delay={0.45}
        />
        <SceneButton onClick={onNext}>Open the invite</SceneButton>
      </div>
    </div>
  );
}

function FloatingFrames() {
  return (
    <div className="frames emoji-memory-field" aria-hidden="true">
      {[
        ['comfort', '🤍'],
        ['warmth', '☕'],
        ['beginning', '✨'],
      ].map(([label, emoji], index) => (
        <motion.div
          key={label}
          className="emoji-memory"
          animate={{ y: [0, -18, 0], rotate: index % 2 ? [5, 1, 5] : [-5, -1, -5] }}
          transition={{ repeat: Infinity, duration: 6 + index, delay: index }}
        >
          <strong>{emoji}</strong>
          <span>{label}</span>
        </motion.div>
      ))}
    </div>
  );
}

function Envelope({ onNext }) {
  const [open, setOpen] = useState(false);
  const [lineCount, setLineCount] = useState(0);
  const letterRef = useRef(null);
  const openEnvelope = useCallback(() => {
    setOpen(true);
    trackEvent('envelope_open');
  }, []);
  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => setLineCount((value) => Math.min(value + 1, letterLines.length)), 360);
    return () => clearInterval(timer);
  }, [open]);
  useEffect(() => {
    if (!letterRef.current) return;
    letterRef.current.scrollTo({ top: letterRef.current.scrollHeight, behavior: 'smooth' });
  }, [lineCount]);
  return (
    <div className={`envelope-scene ${open ? 'is-open' : ''}`} onClick={!open ? openEnvelope : undefined}>
      <FigureDoodles variant="letter" />
      <motion.button
        className="envelope"
        onClick={(event) => {
          event.stopPropagation();
          openEnvelope();
        }}
        whileTap={{ scale: 0.98 }}
        aria-label="Open envelope for Sai"
      >
        <span className="flap" />
        <span className="seal"><GiWaxSeal /></span>
        <span className="for-sai">For Sai ❤️</span>
        <span className="from-bujji">From your Bujji Thalli ♥</span>
      </motion.button>
      {!open && (
        <button
          type="button"
          className="tap-hint tap-button"
          onClick={(event) => {
            event.stopPropagation();
            openEnvelope();
          }}
        >
          Tap to open
        </button>
      )}
      {open && (
        <motion.div ref={letterRef} className="letter" initial={{ y: 180, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.1 }}>
          {letterLines.slice(0, lineCount).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </motion.div>
      )}
      {open && lineCount >= letterLines.length && <SceneButton className="letter-continue" onClick={onNext}>Continue ✨</SceneButton>}
    </div>
  );
}

function SmileCheck({ onNext }) {
  const [messageIndex, setMessageIndex] = useState(-1);
  return (
    <div className="center-stage smile-scene">
      <FigureDoodles variant="smile" />
      <p className="eyebrow">Be honest...</p>
      <h2 className="large-copy">Did you smile a little while reading that? 😌</h2>
      <div className="choice-row">
        <SceneButton onClick={onNext}>Maybe 🤭</SceneButton>
        <SceneButton onClick={() => setMessageIndex((value) => value + 1)}>No 😐</SceneButton>
      </div>
      {messageIndex >= 0 && <motion.p className="toast-line" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{smileMessages[messageIndex % smileMessages.length]}</motion.p>}
    </div>
  );
}

function Blush({ onNext }) {
  return (
    <div className="center-stage blush-scene">
      <FigureDoodles variant="couple" />
      <h2 className="large-copy">A little blush looks cute on you though ❤️</h2>
      <p className="soft-line">Don’t worry...<br />I won’t tell anyone 😌✨</p>
      <SceneButton onClick={onNext}>Continue quietly 🤍</SceneButton>
    </div>
  );
}

function HeartGame({ onComplete }) {
  const [caughtIds, setCaughtIds] = useState([]);
  const hearts = useMemo(() => Array.from({ length: 5 }, (_, i) => ({ id: i, x: 12 + Math.random() * 72, y: 22 + Math.random() * 52 })), []);
  const score = caughtIds.length;
  useEffect(() => {
    if (score >= 5) {
      trackEvent('heart_game_complete');
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 }, colors: ['#f8bbc8', '#fff7e9', '#ffffff'] });
      const timer = setTimeout(onComplete, 1600);
      return () => clearTimeout(timer);
    }
  }, [score, onComplete]);
  return (
    <div className="game-scene">
      <FigureDoodles variant="game" />
      <div className="game-copy">
        <p className="eyebrow">Before invitation...</p>
        <h2>small task for chief guest 😌</h2>
        <span>{Math.min(score, 5)} / 5 hearts</span>
      </div>
      {hearts.map((heart) => (
        <motion.button
          key={heart.id}
          className={`catch-heart ${caughtIds.includes(heart.id) ? 'caught' : ''}`}
          style={{ left: `${heart.x}%`, top: `${heart.y}%` }}
          animate={{ y: [0, -26, 0], scale: [1, 1.12, 1] }}
          transition={{ repeat: Infinity, duration: 2.8 + heart.id * 0.2 }}
          onClick={() => setCaughtIds((ids) => (ids.includes(heart.id) ? ids : [...ids, heart.id]))}
        >
          ❤️
        </motion.button>
      ))}
      {score >= 5 && <motion.h2 className="approved" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>Okay approved ❤️</motion.h2>}
    </div>
  );
}

function RibbonCeremony({ onComplete }) {
  const [cut, setCut] = useState(false);
  const [dragHint, setDragHint] = useState('Drag scissors through the ribbon');
  const scissorsRef = useRef(null);
  const completedRef = useRef(false);
  const transitionTimerRef = useRef(null);
  const scheduleComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    transitionTimerRef.current = window.setTimeout(onComplete, 2300);
  }, [onComplete]);
  useEffect(() => {
    if (cut) scheduleComplete();
  }, [cut, scheduleComplete]);
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);
  const cutRibbon = () => {
    if (cut) return;
    setCut(true);
    navigator.vibrate?.(80);
    gsap.to(scissorsRef.current, { x: -64, y: -120, rotate: -24, duration: 0.78, ease: 'power3.out' });
    confetti({ particleCount: 170, spread: 95, origin: { y: 0.52 }, colors: ['#f8bbc8', '#f9dec0', '#ffffff', '#d9d9e6'] });
    trackEvent('ribbon_cut');
    scheduleComplete();
  };
  const handleDragEnd = (_, info) => {
    if (cut) return;
    const traveledUp = info.offset.y < -70;
    const traveledAcross = Math.abs(info.offset.x) > 58;
    if (traveledUp || traveledAcross) {
      cutRibbon();
      return;
    }
    setDragHint('A little higher, across the ribbon ✨');
  };
  return (
    <div className={`ribbon-scene ${cut ? 'cut' : ''}`}>
      <div className="petals" />
      <FigureDoodles variant="ribbon" />
      <div className="ribbon-copy">
        <p className="eyebrow">Ribbon ceremony 🎀</p>
        <h2>Take the scissors ✨</h2>
        <span>{dragHint}</span>
      </div>
      <div className="ribbon-wrap">
        <span className="ribbon-wave ribbon-wave-left" />
        <span className="ribbon-wave ribbon-wave-right" />
        <span className="ribbon-shimmer" />
      </div>
      <div className="rose-plate" aria-hidden="true">
        <span>🌹</span><span>🥀</span><span>🌹</span><span>✨</span>
      </div>
      <motion.button
        ref={scissorsRef}
        className="scissors"
        onClick={cutRibbon}
        onDragStart={() => setDragHint('Yes, now cut the ribbon ❤️')}
        onDragEnd={handleDragEnd}
        drag={!cut}
        dragElastic={0.18}
        dragConstraints={{ left: -190, right: 190, top: -210, bottom: 40 }}
        whileTap={{ scale: 0.92 }}
        aria-label="Drag scissors to cut ribbon"
      >
        <FiScissors />
      </motion.button>
      <motion.span className="arrow" animate={{ y: [0, 9, 0] }} transition={{ repeat: Infinity, duration: 1.3 }}>↓</motion.span>
      {cut && <motion.p className="ribbon-reveal" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>The beginning officially starts with you ❤️</motion.p>}
      {cut && <button className="ribbon-next" onClick={onComplete}>Continue ✨</button>}
    </div>
  );
}

function OneMoreThing({ onNext }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 2300);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="center-stage moon-scene">
      <FiMoon className="moon-icon" />
      <h2 className="large-copy">There’s still one thing...<span>I wanted to ask.</span></h2>
      {ready && <SceneButton onClick={onNext}>Continue</SceneButton>}
    </div>
  );
}

function YesNo({ onYes }) {
  const [noCount, setNoCount] = useState(0);
  const [toast, setToast] = useState('');
  const [noStyle, setNoStyle] = useState({ left: '56%', top: '70%' });
  const moveNo = () => {
    const nextCount = noCount + 1;
    setNoCount(nextCount);
    setToast(noMessages[nextCount % noMessages.length]);
    setNoStyle({
      left: `${12 + Math.random() * 68}%`,
      top: `${54 + Math.random() * 30}%`,
      transform: `rotate(${Math.random() * 34 - 17}deg) scale(${0.78 + Math.random() * 0.34})`,
    });
    trackEvent('no_click', { noCount: nextCount });
  };
  const accept = () => {
    trackEvent('yes_click', { noCount });
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.62 }, colors: ['#f8bbc8', '#fff7e9', '#ffffff'] });
    onYes();
  };
  return (
    <div className="yesno-scene">
      <FigureDoodles variant="ask" />
      <div className="ask-copy">
        <p>Mana madhya entha kopam,<br />misunderstandings unna...</p>
        <h2>I still want only YOU<br />to open this special beginning ❤️</h2>
        <p>Will you come and make this day even more special? 🥺</p>
      </div>
      <motion.button className="yes-button" style={{ scale: 1 + noCount * 0.08 }} onClick={accept} whileTap={{ scale: 0.96 }}>
        Yes, I will 🥺❤️
      </motion.button>
      <motion.button
        className="no-button"
        style={noStyle}
        onPointerEnter={moveNo}
        onTouchStart={moveNo}
        onClick={moveNo}
      >
        No 😌
      </motion.button>
      {toast && <motion.div className="bottom-toast" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{toast}</motion.div>}
    </div>
  );
}

function YesAccepted({ onDone }) {
  const [activeLine, setActiveLine] = useState(0);
  useEffect(() => {
    const step = setInterval(() => setActiveLine((value) => Math.min(value + 1, acceptedLines.length - 1)), 2050);
    const timer = setTimeout(onDone, 11000);
    return () => {
      clearInterval(step);
      clearTimeout(timer);
    };
  }, [onDone]);
  return (
    <div className="center-stage accepted">
      <FigureDoodles variant="accepted" />
      <AnimatePresence mode="wait">
        <motion.p
          key={acceptedLines[activeLine]}
          className="accepted-line"
          initial={{ opacity: 0, y: 22, scale: 0.96, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -18, scale: 0.98, filter: 'blur(10px)' }}
          transition={{ duration: 0.8 }}
        >
          {acceptedLines[activeLine]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

function EventDetails() {
  return (
    <div className="details-scene">
      <FigureDoodles variant="details" />
      <div className="details-panel">
        <p className="eyebrow">Waffle Den Opening</p>
        <h2>Chief guest details</h2>
        <Detail icon={<FiMapPin />} label="Place" value="Vizag" />
        <Detail label="Opening" value="Between 20th - 25th May" />
        <Detail label="Timing" value="Exact time will let you know soon" />
        <Countdown />
        <div className="details-actions">
          <a className="scene-button" href={import.meta.env.VITE_GOOGLE_MAPS_URL || 'https://maps.google.com/?q=Vizag'} target="_blank" rel="noreferrer">
            Google Maps
          </a>
        </div>
      </div>
    </div>
  );
}

function Detail({ icon, label, value }) {
  return (
    <div className="detail-row">
      <span>{icon}</span>
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}

function Countdown() {
  const target = useMemo(() => new Date('2026-05-20T10:00:00+05:30').getTime(), []);
  const [remaining, setRemaining] = useState(target - Date.now());
  useEffect(() => {
    const timer = setInterval(() => setRemaining(target - Date.now()), 1000);
    return () => clearInterval(timer);
  }, [target]);
  const safe = Math.max(remaining, 0);
  const days = Math.floor(safe / 86400000);
  const hours = Math.floor((safe % 86400000) / 3600000);
  const minutes = Math.floor((safe % 3600000) / 60000);
  return (
    <div className="countdown">
      {[['days', days], ['hours', hours], ['mins', minutes]].map(([label, value]) => (
        <span key={label}><strong>{value}</strong>{label}</span>
      ))}
    </div>
  );
}

function RevealText({ lines, className = '', delay = 0.2 }) {
  return (
    <div className={`reveal-text ${className}`}>
      {lines.map((line, index) => (
        <motion.p
          key={line}
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: delay + index * 1.1, duration: 0.8 }}
        >
          {line}
        </motion.p>
      ))}
    </div>
  );
}

function WaffleMark() {
  return (
    <div className="waffle-mark" aria-hidden="true">
      <span className="plate-ring" />
      <span className="waffle-shadow" />
      <span className="waffle-base">
        {Array.from({ length: 9 }).map((_, index) => (
          <span key={index} className="waffle-cell" />
        ))}
        <span className="syrup syrup-a" />
        <span className="syrup syrup-b" />
        <span className="butter" />
        <span className="berry berry-a" />
        <span className="berry berry-b" />
        <span className="cream" />
      </span>
      <span className="sparkle sparkle-a">✨</span>
      <span className="sparkle sparkle-b">♡</span>
    </div>
  );
}

function startRomanticMelody(melodyRef) {
  if (melodyRef.current) {
    melodyRef.current.context?.resume?.();
    return true;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return false;
  const context = new AudioContext();
  const master = context.createGain();
  const compressor = context.createDynamicsCompressor();
  master.gain.value = 0.18;
  master.connect(compressor);
  compressor.connect(context.destination);

  const notes = [392, 440, 523.25, 659.25, 587.33, 523.25, 440, 392, 329.63, 392, 493.88, 587.33];
  const chords = [
    [261.63, 329.63, 392],
    [293.66, 369.99, 440],
    [329.63, 392, 493.88],
    [349.23, 440, 523.25],
  ];
  let step = 0;
  const playNote = () => {
    const now = context.currentTime;
    const frequency = notes[step % notes.length];
    const chord = chords[Math.floor(step / 2) % chords.length];

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(now);
    oscillator.stop(now + 1.25);

    chord.forEach((chordFrequency, index) => {
      const harmony = context.createOscillator();
      const harmonyGain = context.createGain();
      harmony.type = 'triangle';
      harmony.frequency.setValueAtTime(chordFrequency, now);
      harmonyGain.gain.setValueAtTime(0, now);
      harmonyGain.gain.linearRampToValueAtTime(0.045, now + 0.12 + index * 0.04);
      harmonyGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
      harmony.connect(harmonyGain);
      harmonyGain.connect(master);
      harmony.start(now);
      harmony.stop(now + 1.65);
    });

    const bass = context.createOscillator();
    const bassGain = context.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(chord[0] / 2, now);
    bassGain.gain.setValueAtTime(0, now);
    bassGain.gain.linearRampToValueAtTime(0.08, now + 0.1);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    bass.connect(bassGain);
    bassGain.connect(master);
    bass.start(now);
    bass.stop(now + 1.9);

    step += 1;
  };

  playNote();
  melodyRef.current = {
    context,
    interval: window.setInterval(playNote, 950),
  };
  context.resume?.();
  return true;
}

function stopRomanticMelody(melodyRef) {
  if (!melodyRef.current) return;
  window.clearInterval(melodyRef.current.interval);
  melodyRef.current.context?.close?.();
  melodyRef.current = null;
}

function FigureDoodles({ variant = 'hero' }) {
  return (
    <div className={`figure-doodles figure-${variant}`} aria-hidden="true">
      <motion.span className="emoji-float e1" animate={{ y: [0, -12, 0], rotate: [-4, 4, -4] }} transition={{ repeat: Infinity, duration: 4.8 }}>💗</motion.span>
      <motion.span className="emoji-float e2" animate={{ y: [0, 10, 0], rotate: [5, -3, 5] }} transition={{ repeat: Infinity, duration: 5.4 }}>✨</motion.span>
      <motion.div className="cafe-figure person-a" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 4.2 }}>
        <span className="head" />
        <span className="body" />
      </motion.div>
      <motion.div className="cafe-figure person-b" animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 4.7, delay: 0.3 }}>
        <span className="head" />
        <span className="body" />
      </motion.div>
      <span className="shared-heart">♥</span>
    </div>
  );
}

export default App;
