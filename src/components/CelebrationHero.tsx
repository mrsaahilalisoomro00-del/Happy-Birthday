import { ArrowDown } from 'lucide-react';

interface CelebrationHeroProps {
  recipientName: string;
  subtitle: string;
  onBurstConfetti: () => void;
}

export function CelebrationHero({
  recipientName,
  subtitle,
  onBurstConfetti,
}: CelebrationHeroProps) {
  return (
    <section
      id="celebration"
      className="relative pt-14 pb-20 sm:pt-20 sm:pb-24 px-6 overflow-hidden"
    >
      {/* Ambient soft radial light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-[38rem] h-[22rem] rounded-full bg-gradient-to-r from-rose-200/45 via-amber-100/50 to-purple-200/45 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
        <p className="text-sm sm:text-base font-medium text-plum-600 mb-4">
          A Celebration of Joy · Light · Love
        </p>

        <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-balance leading-[1.06] mb-4 bg-gradient-to-r from-rose-deep via-plum-800 to-amber-600 bg-clip-text text-transparent">
          HAPPY BIRTHDAY!
        </h1>

        {/* Glowing birthday person's name */}
        <div className="relative inline-block mb-6">
          <div
            aria-hidden="true"
            className="absolute -inset-x-6 -inset-y-2 bg-gradient-to-r from-rose-300/45 via-amber-200/55 to-purple-300/45 blur-2xl rounded-full animate-pulse-glow"
          />
          <p className="relative font-display italic text-4xl sm:text-5xl md:text-6xl font-semibold text-plum-950 text-glow-gold px-4 py-1">
            {recipientName}
          </p>
        </div>

        <p className="max-w-xl text-base sm:text-lg text-plum-800/85 leading-relaxed mb-9">
          {subtitle}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="#cake"
            onClick={onBurstConfetti}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm sm:text-base font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer whitespace-nowrap shrink-0"
            style={{
              background: 'linear-gradient(135deg, #d9467a 0%, #a855f7 100%)',
            }}
          >
            <span>Make a Birthday Wish</span>
            <ArrowDown className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onBurstConfetti}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm sm:text-base font-semibold text-plum-950 bg-white/80 border border-rose-200 hover:bg-white transition-all duration-200 hover:-translate-y-0.5 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Toss Confetti</span>
          </button>
        </div>
      </div>
    </section>
  );
}
