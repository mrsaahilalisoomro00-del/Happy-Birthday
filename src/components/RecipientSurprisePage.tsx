import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { fetchBirthdaySurpriseById } from '../services/surpriseService';
import {
  getBackgroundOption,
  getThemeOption,
  type FullBirthdaySurprise,
} from '../types/surprise';
import { BirthdayMusicEngine } from '../utils/celebrationMusic';
import { CelebrationCanvas, type CelebrationCanvasHandle } from './CelebrationCanvas';
import { FloatingBalloons } from './FloatingBalloons';
import { RecipientFirstScreen } from './RecipientFirstScreen';
import { BirthdayMessageCard } from './BirthdayMessageCard';
import { InteractiveCake } from './InteractiveCake';
import { RecipientGallery } from './RecipientGallery';
import { SpecialSurpriseSection } from './SpecialSurpriseSection';
import { FinalBirthdayScreen } from './FinalBirthdayScreen';
import { RecipientMusicVisualizer } from './RecipientMusicVisualizer';

export function RecipientSurprisePage() {
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [surprise, setSurprise] = useState<FullBirthdaySurprise | null>(null);
  const [hasOpened, setHasOpened] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const canvasRef = useRef<CelebrationCanvasHandle | null>(null);
  const musicEngine = useMemo(() => new BirthdayMusicEngine(), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setLoadError(false);

    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    void fetchBirthdaySurpriseById(id)
      .then((result) => {
        if (!active) return;
        if (!result) {
          setNotFound(true);
        } else {
          setSurprise(result);
          document.title = `Happy Birthday, ${result.recipientName}!`;
          if (result.audioDataUrl) {
            musicEngine.setCustomTrack(result.audioDataUrl);
          }
        }
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, musicEngine, retryCount]);

  useEffect(() => {
    return () => {
      musicEngine.destroy();
    };
  }, [musicEngine]);

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-6"
        style={{
          background:
            'linear-gradient(160deg, #fff8fb 0%, #f9effa 52%, #f3ecfc 100%)',
        }}
      >
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-rose-200 border-t-rose-deep animate-spin" />
          <p className="font-display text-lg text-plum-950">
            Unwrapping your surprise...
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-6"
        style={{
          background:
            'linear-gradient(160deg, #fff8fb 0%, #f9effa 52%, #f3ecfc 100%)',
        }}
      >
        <div className="glass-card rounded-3xl max-w-md w-full p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-plum-950 mb-3">
            Could Not Load Surprise
          </h1>
          <p className="text-sm text-plum-800/80 leading-relaxed mb-6">
            There was a temporary connection issue loading this birthday page. Please try
            again.
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-plum-950 hover:bg-plum-800 transition-colors cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (notFound || !surprise) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-6"
        style={{
          background:
            'linear-gradient(160deg, #fff8fb 0%, #f9effa 52%, #f3ecfc 100%)',
        }}
      >
        <div className="glass-card rounded-3xl max-w-md w-full p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-plum-950 mb-3">
            Surprise Link Not Found
          </h1>
          <p className="text-sm text-plum-800/80 leading-relaxed">
            This birthday surprise link is invalid, incomplete, or may have been removed.
            Please ask the sender for a fresh link.
          </p>
        </div>
      </div>
    );
  }

  const theme = getThemeOption(surprise.theme);
  const background = getBackgroundOption(surprise.backgroundColor);

  const handleOpenSurprise = () => {
    setHasOpened(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    window.setTimeout(() => {
      canvasRef.current?.burstConfetti(0.5, 0.35, 110);
      canvasRef.current?.rainConfetti(70);
    }, 120);

    void musicEngine.play().then(() => {
      setIsPlayingMusic(true);
    });
  };

  const handleTogglePlay = () => {
    if (isPlayingMusic) {
      musicEngine.pause();
      setIsPlayingMusic(false);
    } else {
      void musicEngine.play().then(() => setIsPlayingMusic(true));
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    musicEngine.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  const handleCelebrateAgain = () => {
    setResetSignal((s) => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      canvasRef.current?.burstConfetti(0.5, 0.3, 100);
      canvasRef.current?.rainConfetti(65);
    }, 450);
  };

  return (
    <div className="relative min-h-screen">
      <CelebrationCanvas ref={canvasRef} active={hasOpened} />

      {!hasOpened ? (
        <RecipientFirstScreen
          theme={theme}
          background={background}
          onOpenSurprise={handleOpenSurprise}
        />
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="relative z-20 min-h-screen"
          style={{ background: background.celebrationBackground }}
        >
          <FloatingBalloons />

          {/* Hero Name Reveal */}
          <section className="relative pt-16 pb-14 sm:pt-24 sm:pb-20 px-6 text-center overflow-hidden">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div
                className="absolute top-8 left-1/2 -translate-x-1/2 w-[38rem] h-[20rem] rounded-full blur-3xl"
                style={{ backgroundColor: theme.glowColor }}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 max-w-4xl mx-auto"
            >
              <p className="text-sm sm:text-base font-medium text-plum-600 mb-4">
                Sent with love from {surprise.senderName}
              </p>

              <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-balance leading-[1.08] text-plum-950 text-glow-gold mb-6">
                HAPPY BIRTHDAY, {surprise.recipientName.toUpperCase()}! 🎂
              </h1>

              <button
                type="button"
                onClick={() => {
                  canvasRef.current?.burstConfetti(0.5, 0.36, 95);
                  canvasRef.current?.rainConfetti(50);
                }}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm sm:text-base font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
                style={{ background: theme.accentGradient }}
              >
                <span>Celebrate with Confetti</span>
              </button>
            </motion.div>
          </section>

          <main>
            <InteractiveCake
              resetSignal={resetSignal}
              onAllCandlesOut={() => {
                canvasRef.current?.burstConfetti(0.5, 0.5, 100);
                canvasRef.current?.rainConfetti(55);
              }}
            />

            <BirthdayMessageCard
              message={surprise.birthdayMessage}
              senderName={surprise.senderName}
            />

            <RecipientGallery photos={surprise.photos} />

            <SpecialSurpriseSection
              recipientName={surprise.recipientName}
              surpriseTitle="A Special Surprise for You"
              surpriseMessage={surprise.specialGiftMessage}
              senderName={surprise.senderName}
              resetSignal={resetSignal}
              onRevealSurprise={() => {
                canvasRef.current?.burstConfetti(0.5, 0.55, 115);
                canvasRef.current?.rainConfetti(60);
              }}
            />

            <FinalBirthdayScreen
              recipientName={surprise.recipientName}
              finalMessage={`Wishing you endless joy, bright mornings, and unforgettable moments all year long. — ${surprise.senderName}`}
              onCelebrateAgain={handleCelebrateAgain}
            />
          </main>

          <RecipientMusicVisualizer
            engine={musicEngine}
            isPlaying={isPlayingMusic}
            isMuted={isMuted}
            trackLabel={
              surprise.hasCustomAudio && surprise.audioName
                ? surprise.audioName
                : 'Happy Birthday Melody'
            }
            accentGradient={theme.accentGradient}
            onTogglePlay={handleTogglePlay}
            onToggleMute={handleToggleMute}
          />
        </motion.div>
      )}
    </div>
  );
}
