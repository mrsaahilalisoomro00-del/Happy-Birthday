import { useEffect, useState } from 'react';
import { Heart, Sparkles, Star } from 'lucide-react';

interface SpecialSurpriseSectionProps {
  recipientName: string;
  surpriseTitle: string;
  surpriseMessage: string;
  senderName: string;
  onRevealSurprise: () => void;
  resetSignal: number;
}

const SURPRISE_FLOATERS = [
  { top: '-14%', left: '8%', kind: 'heart', delay: '0s' },
  { top: '-10%', right: '10%', kind: 'star', delay: '0.4s' },
  { top: '35%', left: '-6%', kind: 'star', delay: '0.8s' },
  { top: '42%', right: '-6%', kind: 'heart', delay: '0.2s' },
  { bottom: '-12%', left: '16%', kind: 'sparkle', delay: '1.1s' },
  { bottom: '-10%', right: '14%', kind: 'heart', delay: '0.6s' },
];

export function SpecialSurpriseSection({
  recipientName,
  surpriseTitle,
  surpriseMessage,
  senderName,
  onRevealSurprise,
  resetSignal,
}: SpecialSurpriseSectionProps) {
  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(false);

  useEffect(() => {
    if (resetSignal > 0) {
      setIsOpening(false);
      setIsOpened(false);
    }
  }, [resetSignal]);

  const handleTriggerSurprise = () => {
    if (isOpening || isOpened) return;
    setIsOpening(true);
    onRevealSurprise();
    window.setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 620);
  };

  return (
    <section id="surprise" className="relative py-16 sm:py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="glass-card rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
          {/* Ambient golden glow */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
              isOpened ? 'opacity-100' : 'opacity-40'
            }`}
            style={{
              background:
                'radial-gradient(circle at 50% 35%, rgba(254, 240, 138, 0.42) 0%, rgba(251, 207, 232, 0.25) 45%, transparent 75%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            <p className="text-sm font-medium text-plum-600 mb-2">
              One More Gift Inside
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-plum-950 text-balance mb-8">
              A Special Surprise Awaits
            </h2>

            {!isOpened ? (
              <div className="flex flex-col items-center">
                {/* Animated Surprise Gift Box */}
                <div
                  className={`relative w-28 h-28 mb-8 flex flex-col items-center justify-end transition-transform duration-500 ${
                    isOpening ? 'scale-115 -translate-y-2' : 'animate-float-slow'
                  }`}
                >
                  {/* Bow */}
                  <div
                    className={`relative z-20 flex items-end justify-center transition-all duration-500 ${
                      isOpening ? '-translate-y-8 -rotate-12 opacity-0' : 'translate-y-1.5'
                    }`}
                  >
                    <div className="w-8 h-5 rounded-full border-4 border-amber-300 bg-amber-100 -mr-1.5 -rotate-12" />
                    <div className="w-3.5 h-3.5 rounded-full bg-amber-400 z-10" />
                    <div className="w-8 h-5 rounded-full border-4 border-amber-300 bg-amber-100 -ml-1.5 rotate-12" />
                  </div>

                  {/* Lid */}
                  <div
                    className={`relative z-10 w-28 h-7 rounded-lg shadow-md transition-all duration-500 ${
                      isOpening ? '-translate-y-10 -rotate-12 opacity-0' : ''
                    }`}
                    style={{
                      background: 'linear-gradient(135deg, #c084fc 0%, #f472b6 100%)',
                    }}
                  >
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-amber-300" />
                  </div>

                  {/* Base */}
                  <div
                    className="relative w-24 h-20 rounded-b-xl shadow-lg overflow-hidden"
                    style={{
                      background: 'linear-gradient(155deg, #a855f7 0%, #ec4899 100%)',
                    }}
                  >
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 bg-amber-300" />
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-4 bg-amber-200/90" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleTriggerSurprise}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, #db2777 0%, #9333ea 100%)',
                    boxShadow: '0 14px 28px -8px rgba(219, 39, 119, 0.45)',
                  }}
                >
                  <span>OPEN YOUR SPECIAL GIFT 💝</span>
                </button>
              </div>
            ) : (
              <div className="relative max-w-xl w-full mt-2 p-7 sm:p-9 rounded-2xl bg-white/85 border border-rose-200/80 shadow-lg">
                {/* Glowing floating hearts & stars around reveal */}
                <div aria-hidden="true" className="pointer-events-none">
                  {SURPRISE_FLOATERS.map((item, idx) => (
                    <div
                      key={idx}
                      className="absolute animate-twinkle"
                      style={{
                        top: item.top,
                        bottom: item.bottom,
                        left: item.left,
                        right: item.right,
                        animationDelay: item.delay,
                      }}
                    >
                      {item.kind === 'heart' && (
                        <Heart className="w-6 h-6 text-rose-500 fill-rose-300 drop-shadow-sm" />
                      )}
                      {item.kind === 'star' && (
                        <Star className="w-6 h-6 text-amber-400 fill-amber-200 drop-shadow-sm" />
                      )}
                      {item.kind === 'sparkle' && (
                        <Sparkles className="w-6 h-6 text-purple-500 drop-shadow-sm" />
                      )}
                    </div>
                  ))}
                </div>

                <p className="font-display italic text-2xl sm:text-3xl font-semibold text-rose-deep mb-4">
                  {surpriseTitle}, {recipientName}
                </p>
                <p className="text-base sm:text-lg text-plum-950 leading-relaxed mb-6">
                  {surpriseMessage}
                </p>
                <p className="font-display italic text-base text-plum-600">
                  With warmth &mdash; {senderName}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
