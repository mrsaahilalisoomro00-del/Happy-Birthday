import { useEffect, useState } from 'react';
import { Flame, RotateCcw, Wind } from 'lucide-react';

interface InteractiveCakeProps {
  onAllCandlesOut: () => void;
  resetSignal: number;
}

const CANDLE_COLORS = [
  { body: 'linear-gradient(90deg, #fda4af 0%, #f43f5e 100%)', stripe: '#fff1f2' },
  { body: 'linear-gradient(90deg, #e9d5ff 0%, #a855f7 100%)', stripe: '#faf5ff' },
  { body: 'linear-gradient(90deg, #fde68a 0%, #f59e0b 100%)', stripe: '#fffbeb' },
  { body: 'linear-gradient(90deg, #f9a8d4 0%, #db2777 100%)', stripe: '#fdf2f8' },
  { body: 'linear-gradient(90deg, #c4b5fd 0%, #7c3aed 100%)', stripe: '#f5f3ff' },
];

export function InteractiveCake({ onAllCandlesOut, resetSignal }: InteractiveCakeProps) {
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [recentlyExtinguished, setRecentlyExtinguished] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
  ]);
  const [wishTriggered, setWishTriggered] = useState(false);

  // Reset candles when Celebrate Again is pressed
  useEffect(() => {
    if (resetSignal > 0) {
      setLitCandles([true, true, true, true, true]);
      setRecentlyExtinguished([false, false, false, false, false]);
      setWishTriggered(false);
    }
  }, [resetSignal]);

  const remainingLit = litCandles.filter(Boolean).length;

  const blowOutCandle = (index: number) => {
    if (!litCandles[index]) return;

    const next = [...litCandles];
    next[index] = false;
    setLitCandles(next);

    setRecentlyExtinguished((prev) => {
      const copy = [...prev];
      copy[index] = true;
      return copy;
    });

    if (next.every((lit) => !lit) && !wishTriggered) {
      setWishTriggered(true);
      onAllCandlesOut();
    }
  };

  const blowOutAll = () => {
    if (remainingLit === 0) return;
    setLitCandles([false, false, false, false, false]);
    setRecentlyExtinguished([true, true, true, true, true]);
    if (!wishTriggered) {
      setWishTriggered(true);
      onAllCandlesOut();
    }
  };

  const relightAll = () => {
    setLitCandles([true, true, true, true, true]);
    setRecentlyExtinguished([false, false, false, false, false]);
    setWishTriggered(false);
  };

  return (
    <section id="cake" className="relative py-16 sm:py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-sm font-medium text-plum-600 mb-2">
            Make a Wish
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-plum-950 text-balance mb-3">
            Blow Out the Birthday Candles
          </h2>
          <p className="text-sm sm:text-base text-plum-800/80 max-w-lg mx-auto">
            {remainingLit > 0
              ? `Click each glowing candle to blow it out (${remainingLit} remaining).`
              : 'Every candle has been blown out with a wish!'}
          </p>
        </div>

        <div className="glass-card rounded-3xl px-6 py-10 sm:py-14 flex flex-col items-center relative overflow-hidden">
          {/* Warm ambient glow when candles are lit */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-12 w-72 h-44 rounded-full blur-3xl transition-opacity duration-700 ${
              remainingLit > 0 ? 'opacity-75' : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(253, 224, 71, 0.45) 0%, rgba(251, 146, 60, 0.2) 55%, transparent 100%)',
            }}
          />

          {/* 3D-Style Layered Birthday Cake */}
          <div className="relative pt-16 pb-4 flex flex-col items-center select-none">
            {/* Candles Row */}
            <div className="relative z-20 flex items-end justify-center gap-4 sm:gap-6 -mb-2.5">
              {CANDLE_COLORS.map((candle, idx) => {
                const isLit = litCandles[idx];
                const showSmoke = !isLit && recentlyExtinguished[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => blowOutCandle(idx)}
                    aria-label={
                      isLit
                        ? `Blow out candle ${idx + 1}`
                        : `Candle ${idx + 1} blown out`
                    }
                    className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md p-1.5 cursor-pointer"
                  >
                    {/* Flame or Smoke */}
                    <div className="relative w-6 h-10 mb-0.5">
                      {isLit && (
                        <>
                          {/* Flame halo */}
                          <span
                            aria-hidden="true"
                            className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-amber-300/45 blur-md group-hover:scale-125 transition-transform"
                          />
                          {/* Outer golden flame */}
                          <span
                            aria-hidden="true"
                            className="animate-flame absolute bottom-0 left-1/2 w-4 h-7 rounded-full"
                            style={{
                              background:
                                'radial-gradient(ellipse at 50% 70%, #ffffff 0%, #fde047 35%, #fb923c 78%, rgba(244,63,94,0.85) 100%)',
                              borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%',
                              boxShadow: '0 0 16px rgba(251, 191, 36, 0.8)',
                            }}
                          />
                        </>
                      )}

                      {showSmoke && (
                        <span
                          aria-hidden="true"
                          className="animate-smoke absolute bottom-0 left-1/2 w-3 h-3 rounded-full bg-plum-600/30 blur-[2px]"
                        />
                      )}
                    </div>

                    {/* Wick */}
                    <div className="w-0.5 h-2 bg-plum-950/70 rounded-full" />

                    {/* Candle wax cylinder */}
                    <div
                      className="relative w-3.5 sm:w-4 h-12 sm:h-14 rounded-t-sm rounded-b-xs shadow-sm overflow-hidden transition-transform group-hover:-translate-y-0.5"
                      style={{
                        background: candle.body,
                        boxShadow:
                          'inset -2px 0 4px rgba(0,0,0,0.12), inset 2px 0 3px rgba(255,255,255,0.45)',
                      }}
                    >
                      {/* Diagonal decorative stripes */}
                      <div
                        className="w-full h-1.5 mt-2 -skew-y-12 opacity-60"
                        style={{ backgroundColor: candle.stripe }}
                      />
                      <div
                        className="w-full h-1.5 mt-2.5 -skew-y-12 opacity-60"
                        style={{ backgroundColor: candle.stripe }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Top Cake Tier */}
            <div
              className="relative z-10 w-44 sm:w-52 h-16 sm:h-20 rounded-t-2xl shadow-md overflow-hidden"
              style={{
                background:
                  'linear-gradient(90deg, #fce7f3 0%, #fbcfe8 48%, #f472b6 100%)',
                boxShadow:
                  'inset 0 6px 10px rgba(255,255,255,0.75), inset -10px 0 18px rgba(190, 24, 93, 0.14)',
              }}
            >
              {/* Cream frosting top & drips */}
              <div className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-white to-rose-50 rounded-t-2xl" />
              <div className="absolute top-3 left-3 w-4 h-5 bg-rose-50 rounded-b-full" />
              <div className="absolute top-3 left-11 w-5 h-7 bg-rose-50 rounded-b-full" />
              <div className="absolute top-3 left-20 w-4 h-4 bg-rose-50 rounded-b-full" />
              <div className="absolute top-3 right-12 w-5 h-6 bg-rose-50 rounded-b-full" />
              <div className="absolute top-3 right-4 w-4 h-5 bg-rose-50 rounded-b-full" />
              {/* Golden sugar pearls */}
              <div className="absolute bottom-2 inset-x-3 flex justify-between">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-2 h-2 rounded-full bg-gradient-to-br from-amber-200 to-amber-500 shadow-xs"
                  />
                ))}
              </div>
            </div>

            {/* Middle Cake Tier */}
            <div
              className="relative z-10 w-60 sm:w-72 h-20 sm:h-24 rounded-t-2xl -mt-1 shadow-lg overflow-hidden"
              style={{
                background:
                  'linear-gradient(90deg, #f3e8ff 0%, #e9d5ff 50%, #c084fc 100%)',
                boxShadow:
                  'inset 0 6px 12px rgba(255,255,255,0.75), inset -14px 0 22px rgba(107, 33, 168, 0.14)',
              }}
            >
              {/* Lavender-white frosting drips */}
              <div className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-white to-purple-50" />
              <div className="absolute top-3 left-4 w-5 h-6 bg-purple-50 rounded-b-full" />
              <div className="absolute top-3 left-14 w-6 h-8 bg-purple-50 rounded-b-full" />
              <div className="absolute top-3 left-28 w-5 h-5 bg-purple-50 rounded-b-full" />
              <div className="absolute top-3 right-16 w-6 h-7 bg-purple-50 rounded-b-full" />
              <div className="absolute top-3 right-5 w-5 h-5 bg-purple-50 rounded-b-full" />
              {/* Ribbon trim */}
              <div className="absolute bottom-2.5 inset-x-0 h-2.5 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 opacity-90" />
            </div>

            {/* Bottom Cake Tier */}
            <div
              className="relative z-10 w-72 sm:w-88 h-20 sm:h-24 rounded-t-2xl rounded-b-lg -mt-1 shadow-xl overflow-hidden"
              style={{
                background:
                  'linear-gradient(90deg, #fff1f2 0%, #fda4af 52%, #e879a9 100%)',
                boxShadow:
                  'inset 0 6px 12px rgba(255,255,255,0.75), inset -16px 0 24px rgba(190, 24, 93, 0.16)',
              }}
            >
              <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-white to-rose-50" />
              {/* Scalloped whipped cream piping along bottom */}
              <div className="absolute bottom-0 inset-x-0 flex justify-around">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-5 h-3.5 bg-white/95 rounded-t-full shadow-xs"
                  />
                ))}
              </div>
            </div>

            {/* 3D Ceramic Cake Stand */}
            <div className="relative z-0 flex flex-col items-center -mt-1">
              <div
                className="w-80 sm:w-96 h-5 rounded-full shadow-md"
                style={{
                  background:
                    'linear-gradient(90deg, #f8fafc 0%, #ffffff 50%, #e2e8f0 100%)',
                  boxShadow: '0 8px 20px -4px rgba(107, 33, 168, 0.18)',
                }}
              />
              <div
                className="w-20 h-7 rounded-b-lg"
                style={{
                  background: 'linear-gradient(90deg, #e2e8f0 0%, #ffffff 50%, #cbd5e1 100%)',
                }}
              />
              <div
                className="w-40 h-3 rounded-full shadow-md"
                style={{
                  background: 'linear-gradient(90deg, #cbd5e1 0%, #ffffff 50%, #cbd5e1 100%)',
                }}
              />
            </div>
          </div>

          {/* Wish Reveal Banner when all candles are blown out */}
          <div className="mt-6 min-h-[4.5rem] flex flex-col items-center justify-center text-center">
            {remainingLit === 0 ? (
              <div className="animate-fade-in flex flex-col items-center gap-3">
                <p className="font-display text-2xl sm:text-3xl font-semibold text-rose-deep text-glow-gold">
                  Your wish is on its way! ✨
                </p>
                <button
                  type="button"
                  onClick={relightAll}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium text-plum-950 bg-white border border-rose-200 hover:bg-rose-50 transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Relight Candles</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={blowOutAll}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-plum-950 bg-amber-100/90 hover:bg-amber-200/90 border border-amber-300/80 transition-all shadow-xs cursor-pointer whitespace-nowrap shrink-0"
              >
                <Wind className="w-4 h-4" />
                <span>Blow Out All Candles</span>
                <Flame className="w-4 h-4 text-amber-600" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
