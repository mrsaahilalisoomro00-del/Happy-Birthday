import { useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Star } from 'lucide-react';
import type { BackgroundOption, ThemeOption } from '../types/surprise';

interface RecipientFirstScreenProps {
  theme: ThemeOption;
  background: BackgroundOption;
  onOpenSurprise: () => void;
}

const FIRST_SCREEN_BALLOONS = [
  { left: '8%', size: 52, color: '#F9A8D4', highlight: '#FCE7F3', duration: '18s', delay: '-2s' },
  { left: '22%', size: 42, color: '#DDD6FE', highlight: '#F5F3FF', duration: '22s', delay: '-9s' },
  { left: '78%', size: 48, color: '#FDE68A', highlight: '#FFFBEB', duration: '20s', delay: '-5s' },
  { left: '90%', size: 44, color: '#C4B5FD', highlight: '#EDE9FE', duration: '23s', delay: '-14s' },
];

const GLOWING_STARS = [
  { top: '12%', left: '12%', delay: '0s', size: 18 },
  { top: '18%', left: '84%', delay: '0.7s', size: 20 },
  { top: '72%', left: '14%', delay: '1.1s', size: 16 },
  { top: '76%', left: '86%', delay: '0.4s', size: 18 },
  { top: '42%', left: '8%', delay: '1.5s', size: 14 },
  { top: '38%', left: '92%', delay: '0.9s', size: 15 },
  { top: '86%', left: '46%', delay: '1.3s', size: 14 },
];

export function RecipientFirstScreen({
  theme,
  background,
  onOpenSurprise,
}: RecipientFirstScreenProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpenSurprise();
    }, 650);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: opening ? 0 : 1, scale: opening ? 1.06 : 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Birthday surprise entrance"
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-6 overflow-hidden select-none"
      style={{ background: background.welcomeBackground }}
    >
      {/* Floating Balloons */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FIRST_SCREEN_BALLOONS.map((b, idx) => (
          <div
            key={idx}
            className="absolute bottom-0 animate-balloon-rise opacity-0"
            style={
              {
                left: b.left,
                '--balloon-duration': b.duration,
                '--balloon-delay': b.delay,
              } as CSSProperties
            }
          >
            <svg width={b.size} height={b.size * 1.85} viewBox="0 0 60 112" fill="none">
              <path
                d="M30 68 C26 82, 34 94, 29 110"
                stroke="rgba(167, 139, 175, 0.55)"
                strokeWidth="1.2"
              />
              <ellipse cx="30" cy="34" rx="24" ry="30" fill={b.color} fillOpacity="0.82" />
              <ellipse
                cx="21"
                cy="22"
                rx="6"
                ry="11"
                transform="rotate(-18 21 22)"
                fill={b.highlight}
                fillOpacity="0.72"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Small Glowing Stars & Soft Animated Particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl animate-pulse-glow"
          style={{ backgroundColor: theme.glowColor }}
        />
        <div
          className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl animate-pulse-glow"
          style={{ backgroundColor: 'rgba(245, 210, 122, 0.35)' }}
        />

        {GLOWING_STARS.map((star, idx) => (
          <div
            key={idx}
            className="absolute animate-twinkle"
            style={{ top: star.top, left: star.left, animationDelay: star.delay }}
          >
            {idx % 2 === 0 ? (
              <Star
                width={star.size}
                height={star.size}
                className="text-amber-300 fill-amber-200/80 drop-shadow-sm"
              />
            ) : (
              <Sparkles
                width={star.size}
                height={star.size}
                className="text-rose-300 drop-shadow-sm"
              />
            )}
          </div>
        ))}
      </div>

      {/* Centerpiece: Animated Gift Box + ONE Large Button */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <motion.button
          type="button"
          onClick={handleOpen}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          aria-label="Open birthday gift box"
          className="group relative mb-10 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-300 rounded-3xl p-4 cursor-pointer"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full blur-2xl scale-110 transition-transform duration-500 group-hover:scale-125"
            style={{
              background:
                'radial-gradient(circle, rgba(251, 207, 232, 0.65) 0%, rgba(253, 230, 138, 0.55) 50%, transparent 80%)',
            }}
          />

          <div
            className={`relative w-40 h-40 sm:w-48 sm:h-48 flex flex-col items-center justify-end transition-transform duration-500 ${
              opening ? 'scale-110 -translate-y-3' : 'animate-float-slow'
            }`}
          >
            {/* Gift Bow */}
            <div
              className={`relative z-20 flex items-end justify-center transition-all duration-500 ${
                opening ? '-translate-y-10 -rotate-12 opacity-0' : 'translate-y-2'
              }`}
            >
              <div className="w-11 h-7 rounded-full border-[5px] border-amber-300 bg-amber-200/70 -mr-2 -rotate-12 shadow-sm" />
              <div className="w-4.5 h-4.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 z-10 shadow-sm" />
              <div className="w-11 h-7 rounded-full border-[5px] border-amber-300 bg-amber-200/70 -ml-2 rotate-12 shadow-sm" />
            </div>

            {/* Gift Lid */}
            <div
              className={`relative z-10 w-40 sm:w-48 h-10 rounded-xl shadow-md transition-all duration-500 overflow-hidden ${
                opening ? '-translate-y-10 -rotate-12 opacity-0' : ''
              }`}
              style={{
                background: theme.accentGradient,
                boxShadow:
                  '0 8px 22px -6px rgba(217, 70, 122, 0.45), inset 0 2px 4px rgba(255,255,255,0.6)',
              }}
            >
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-b from-amber-200 via-amber-300 to-amber-400" />
            </div>

            {/* Gift Base */}
            <div
              className="relative w-36 sm:w-44 h-28 sm:h-32 rounded-b-2xl shadow-2xl overflow-hidden"
              style={{
                background: theme.accentGradient,
                boxShadow:
                  '0 24px 44px -12px rgba(147, 51, 234, 0.38), inset 0 3px 6px rgba(255,255,255,0.45)',
              }}
            >
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-b from-amber-200 via-amber-300 to-amber-400" />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-5 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 opacity-95" />
              <div
                aria-hidden="true"
                className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                style={{ animation: 'shimmer-sweep 3.2s ease-in-out infinite' }}
              />
            </div>
          </div>
        </motion.button>

        <motion.button
          type="button"
          onClick={handleOpen}
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.97 }}
          className="px-9 py-4 sm:px-11 sm:py-5 rounded-full text-base sm:text-xl font-bold tracking-wide text-white shadow-2xl cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          style={{
            background: theme.accentGradient,
            boxShadow: `0 18px 40px -8px ${theme.glowColor}`,
          }}
        >
          OPEN YOUR SURPRISE 🎁
        </motion.button>
      </div>
    </motion.section>
  );
}
