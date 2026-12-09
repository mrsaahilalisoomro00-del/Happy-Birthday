import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface BirthdayMessageCardProps {
  message: string;
  senderName: string;
}

export function BirthdayMessageCard({ message, senderName }: BirthdayMessageCardProps) {
  const [displayedCount, setDisplayedCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Trigger typing animation when section enters viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      setHasStarted(true);
      setDisplayedCount(message.length);
      setIsDone(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [message.length]);

  // Reset typing cleanly if message text is customized
  useEffect(() => {
    if (hasStarted) {
      setDisplayedCount(0);
      setIsDone(false);
    }
  }, [message, hasStarted]);

  useEffect(() => {
    if (!hasStarted || isDone) return;
    if (displayedCount >= message.length) {
      setIsDone(true);
      return;
    }

    const currentChar = message[displayedCount];
    const delay = currentChar === '\n' ? 180 : currentChar === '.' || currentChar === '!' ? 95 : 22;

    const timer = window.setTimeout(() => {
      setDisplayedCount((c) => Math.min(message.length, c + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [hasStarted, isDone, displayedCount, message]);

  const handleReplay = () => {
    setHasStarted(true);
    setDisplayedCount(0);
    setIsDone(false);
  };

  const handleShowAll = () => {
    setHasStarted(true);
    setDisplayedCount(message.length);
    setIsDone(true);
  };

  const visibleText = message.slice(0, displayedCount);

  return (
    <section
      id="message"
      ref={sectionRef}
      className="relative py-16 sm:py-24 px-6"
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-sm font-medium text-plum-600 mb-2">
            From the Heart
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-plum-950 text-balance">
            A Special Message For You ❤️
          </h2>
        </div>

        <article className="glass-card rounded-3xl p-7 sm:p-11 relative overflow-hidden">
          {/* Subtle top-right golden light accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-amber-200/35 blur-3xl"
          />

          <div className="relative z-10">
            <div className="min-h-[12rem] text-base sm:text-lg leading-[1.8] text-plum-950 whitespace-pre-line font-normal">
              {visibleText}
              {!isDone && (
                <span
                  aria-hidden="true"
                  className="inline-block w-0.5 h-5 bg-rose-deep align-middle ml-1 animate-pulse"
                />
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-rose-200/70 flex flex-wrap items-center justify-between gap-4">
              <p className="font-display italic text-lg text-plum-800">
                &mdash; {senderName}
              </p>

              <div className="flex items-center gap-3">
                {!isDone && (
                  <button
                    type="button"
                    onClick={handleShowAll}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-plum-800 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Reveal Full Note
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium text-plum-800 hover:bg-white/80 border border-rose-200/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay Typing</span>
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
