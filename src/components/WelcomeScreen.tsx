import { useState } from 'react';
import { Heart, Sparkles, Star } from 'lucide-react';

interface WelcomeScreenProps {
  recipientName: string;
  onOpenSurprise: () => void;
}

const AMBIENT_PARTICLES = [
  { top: '12%', left: '10%', kind: 'heart', delay: '0s', duration: '4.2s' },
  { top: '20%', left: '84%', kind: 'star', delay: '0.8s', duration: '3.6s' },
  { top: '70%', left: '12%', kind: 'star', delay: '1.2s', duration: '4.5s' },
  { top: '76%', left: '86%', kind: 'heart', delay: '0.4s', duration: '3.9s' },
  { top: '38%', left: '6%', kind: 'sparkle', delay: '1.6s', duration: '4.1s' },
  { top: '34%', left: '91%', kind: 'sparkle', delay: '0.3s', duration: '3.4s' },
  { top: '86%', left: '28%', kind: 'star', delay: '1.9s', duration: '4.8s' },
  { top: '15%', left: '65%', kind: 'heart', delay: '1.1s', duration: '4.4s' },
];

export function WelcomeScreen({ recipientName, onOpenSurprise }: WelcomeScreenProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpenSurprise();
    }, 680);
  };

  return (
    <section
      aria-label="Welcome surprise"
      className={`relative min-h-screen w-full flex flex-col items-center justify-center px-6 py-12 overflow-hidden transition-all duration-700 ${
        opening ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 20% 20%, rgba(251, 207, 232, 0.55) 0%, transparent 45%), radial-gradient(circle at 82% 24%, rgba(221, 214, 254, 0.6) 0%, transparent 48%), radial-gradient(circle at 50% 82%, rgba(254, 243, 199, 0.55) 0%, transparent 50%), linear-gradient(160deg, #fff9fc 0%, #f9effa 52%, #f3ecfc 100%)',
      }}
    >
      {/* Floating ambient hearts, stars & glowing orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-rose-200/35 blur-3xl animate-pulse-glow" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-purple-200/35 blur-3xl animate-pulse-glow" />

        {AMBIENT_PARTICLES.map((item, idx) => (
          <div
            key={idx}
            className="absolute animate-twinkle"
            style={{
              top: item.top,
              left: item.left,
              animationDelay: item.delay,
              animationDuration: item.duration,
            }}
          >
            {item.kind === 'heart' && (
              <Heart className="w-5 h-5 text-rose-400/75 fill-rose-300/60" />
            )}
            {item.kind === 'star' && (
              <Star className="w-5 h-5 text-amber-400/80 fill-amber-200/70" />
            )}
            {item.kind === 'sparkle' && (
              <Sparkles className="w-5 h-5 text-purple-400/75" />
            )}
          </div>
        ))}

        {/* Two subtle decorative welcome balloons */}
        <svg
          width="54"
          height="100"
          viewBox="0 0 60 110"
          fill="none"
          className="hidden sm:block absolute top-16 left-16 opacity-80 animate-float-slow"
        >
          <path d="M30 68 C27 84, 33 95, 29 108" stroke="#C4B5FD" strokeWidth="1.2" />
          <ellipse cx="30" cy="34" rx="23" ry="29" fill="#F9A8D4" fillOpacity="0.65" />
          <ellipse cx="21" cy="23" rx="6" ry="10" transform="rotate(-18 21 23)" fill="#FFF" fillOpacity="0.6" />
        </svg>
        <svg
          width="50"
          height="94"
          viewBox="0 0 60 110"
          fill="none"
          className="hidden sm:block absolute bottom-20 right-16 opacity-80 animate-float-slow"
          style={{ animationDelay: '-2.2s' }}
        >
          <path d="M30 68 C33 84, 27 95, 31 108" stroke="#F9A8D4" strokeWidth="1.2" />
          <ellipse cx="30" cy="34" rx="23" ry="29" fill="#C4B5FD" fillOpacity="0.65" />
          <ellipse cx="21" cy="23" rx="6" ry="10" transform="rotate(-18 21 23)" fill="#FFF" fillOpacity="0.6" />
        </svg>
      </div>

      {/* Main focal welcome card */}
      <div className="relative z-10 max-w-3xl w-full flex flex-col items-center text-center">
        <p className="text-sm sm:text-base font-medium tracking-wide text-plum-600 mb-3">
          For {recipientName} · A Handwritten Digital Keepsake
        </p>

        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-plum-950 leading-[1.12] text-balance mb-4">
          A Special Day for Someone Special!
        </h1>

        <p className="text-lg sm:text-xl text-plum-800/85 font-normal max-w-xl mb-10">
          Today is all about you!
        </p>

        {/* Interactive 3D-style animated birthday gift box */}
        <button
          type="button"
          onClick={handleOpen}
          aria-label="Open birthday gift box"
          className="group relative mb-10 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-300 rounded-3xl p-4 cursor-pointer"
        >
          {/* Soft golden halo behind gift */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-rose-300/40 via-amber-200/45 to-purple-300/40 blur-2xl scale-110 group-hover:scale-125 transition-transform duration-500"
          />

          <div
            className={`relative w-36 h-36 sm:w-44 sm:h-44 flex flex-col items-center justify-end transition-transform duration-500 ${
              opening ? 'scale-110 -translate-y-2' : 'animate-float-slow group-hover:scale-105'
            }`}
          >
            {/* Gift Bow */}
            <div
              className={`relative z-20 flex items-end justify-center transition-all duration-500 ${
                opening ? '-translate-y-8 -rotate-6 opacity-90' : 'translate-y-2'
              }`}
            >
              <div className="w-10 h-6 rounded-full border-[5px] border-amber-300 bg-amber-200/60 -mr-2 -rotate-12 shadow-sm" />
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-amber-200 to-amber-400 z-10 shadow-sm" />
              <div className="w-10 h-6 rounded-full border-[5px] border-amber-300 bg-amber-200/60 -ml-2 rotate-12 shadow-sm" />
            </div>

            {/* Gift Lid */}
            <div
              className={`relative z-10 w-36 sm:w-44 h-9 rounded-xl shadow-md transition-all duration-500 overflow-hidden ${
                opening ? '-translate-y-8 -rotate-12' : 'group-hover:-translate-y-1.5'
              }`}
              style={{
                background: 'linear-gradient(135deg, #f9a8d4 0%, #e879a9 55%, #c084fc 100%)',
                boxShadow: '0 8px 20px -6px rgba(217, 70, 122, 0.45), inset 0 2px 3px rgba(255,255,255,0.65)',
              }}
            >
              {/* Lid vertical ribbon */}
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-b from-amber-200 via-amber-300 to-amber-400 shadow-inner" />
            </div>

            {/* Gift Box Base */}
            <div
              className="relative w-32 sm:w-40 h-24 sm:h-28 rounded-b-2xl shadow-xl overflow-hidden"
              style={{
                background: 'linear-gradient(155deg, #fbcfe8 0%, #f472b6 55%, #a855f7 100%)',
                boxShadow:
                  '0 22px 40px -12px rgba(147, 51, 234, 0.35), inset 0 3px 6px rgba(255,255,255,0.45)',
              }}
            >
              {/* Vertical Ribbon */}
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-b from-amber-200 via-amber-300 to-amber-400" />
              {/* Horizontal Ribbon */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-5 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 opacity-95" />
              {/* Subtle shimmer sweep */}
              <div
                aria-hidden="true"
                className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                style={{ animation: 'shimmer-sweep 3.5s ease-in-out infinite' }}
              />
            </div>
          </div>
        </button>

        {/* Primary Welcome CTA */}
        <button
          type="button"
          onClick={handleOpen}
          className="relative inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full text-base sm:text-lg font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-300 cursor-pointer whitespace-nowrap shrink-0"
          style={{
            background: 'linear-gradient(135deg, #d9467a 0%, #a855f7 60%, #c084fc 100%)',
            boxShadow: '0 14px 32px -8px rgba(217, 70, 122, 0.48)',
          }}
        >
          <span>Open Your Surprise 🎁</span>
        </button>
      </div>
    </section>
  );
}
