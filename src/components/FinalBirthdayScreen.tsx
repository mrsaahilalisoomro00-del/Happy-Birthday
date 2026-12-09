import { useEffect, useRef } from 'react';
import { Sparkles, Star } from 'lucide-react';

interface FinalBirthdayScreenProps {
  recipientName: string;
  finalMessage: string;
  onCelebrateAgain: () => void;
}

interface FireworkRocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

const FIREWORK_COLORS = ['#F9A8D4', '#FDE68A', '#DDD6FE', '#F472B6', '#FFFFFF', '#FBBF24'];

const TWINKLING_STARS = [
  { top: '12%', left: '14%', size: 14, delay: '0s' },
  { top: '22%', left: '82%', size: 18, delay: '0.6s' },
  { top: '68%', left: '10%', size: 12, delay: '1.2s' },
  { top: '76%', left: '88%', size: 16, delay: '0.4s' },
  { top: '18%', left: '48%', size: 12, delay: '1.5s' },
  { top: '82%', left: '34%', size: 14, delay: '0.9s' },
];

export function FinalBirthdayScreen({
  recipientName,
  finalMessage,
  onCelebrateAgain,
}: FinalBirthdayScreenProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<FireworkRocket[]>([]);
  const sparksRef = useRef<FireworkSpark[]>([]);
  const inViewRef = useRef(false);

  const launchRocket = (xRatio?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const x = (xRatio ?? 0.15 + Math.random() * 0.7) * width;
    rocketsRef.current.push({
      x,
      y: height + 10,
      targetY: height * (0.18 + Math.random() * 0.34),
      vy: -(5.5 + Math.random() * 2.5),
      color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
    });
  };

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(section);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = section.clientWidth;
      const h = section.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let frame = 0;
    let rafId = 0;

    const animate = () => {
      const w = section.clientWidth;
      const h = section.clientHeight;

      ctx.clearRect(0, 0, w, h);

      if (inViewRef.current && !prefersReducedMotion && frame % 48 === 0) {
        launchRocket();
      }

      // Update rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.y += r.vy;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY) {
          // Explode into glowing pastel sparks
          const count = 42;
          for (let j = 0; j < count; j++) {
            const angle = (Math.PI * 2 * j) / count + Math.random() * 0.15;
            const speed = 1.6 + Math.random() * 3.8;
            sparksRef.current.push({
              x: r.x,
              y: r.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              alpha: 1,
              color: r.color,
              size: 1.8 + Math.random() * 1.8,
            });
          }
          rocketsRef.current.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const s = sparksRef.current[i];
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.045;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.016;

        if (s.alpha <= 0) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      frame++;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        launchRocket(ratio);
      }}
      className="relative py-24 sm:py-32 px-6 overflow-hidden text-white select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 15%, rgba(168, 85, 247, 0.35) 0%, transparent 55%), radial-gradient(circle at 20% 80%, rgba(244, 114, 182, 0.25) 0%, transparent 50%), linear-gradient(180deg, #251434 0%, #1a0d26 100%)',
      }}
    >
      {/* Fireworks Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      />

      {/* Glowing Twinkling Stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {TWINKLING_STARS.map((star, idx) => (
          <Star
            key={idx}
            width={star.size}
            height={star.size}
            className="absolute text-amber-200 fill-amber-200/80 animate-twinkle"
            style={{
              top: star.top,
              left: star.left,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-20 max-w-3xl mx-auto text-center flex flex-col items-center">
        <div className="w-12 h-12 rounded-full bg-white/10 border border-amber-200/30 flex items-center justify-center mb-6">
          <Sparkles className="w-5 h-5 text-amber-200" />
        </div>

        <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-balance mb-5 text-white text-glow-gold">
          Once Again, Happy Birthday! ❤️
        </h2>

        <p className="text-lg sm:text-xl text-rose-100/90 max-w-xl leading-relaxed mb-10">
          {finalMessage}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCelebrateAgain();
            }}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-plum-950 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl cursor-pointer whitespace-nowrap shrink-0"
            style={{
              background: 'linear-gradient(135deg, #fde68a 0%, #fbcfe8 100%)',
            }}
          >
            <span>Celebrate Again 🎉</span>
          </button>
        </div>

        <p className="mt-10 text-xs text-purple-200/65">
          Made with love for {recipientName} · Tap the night sky to launch a firework
        </p>
      </div>
    </section>
  );
}
