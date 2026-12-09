import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface CelebrationCanvasHandle {
  burstConfetti: (originXRatio?: number, originYRatio?: number, count?: number) => void;
  rainConfetti: (count?: number) => void;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  opacity: number;
  shape: 'rect' | 'circle' | 'star';
  gravity: number;
  drag: number;
}

const PASTEL_CONFETTI_COLORS = [
  '#F472B6', // pastel rose
  '#FBCFE8', // soft pink
  '#C084FC', // lavender purple
  '#DDD6FE', // soft lilac
  '#F5D27A', // soft gold
  '#FDE68A', // warm buttercream
  '#FFFFFF', // pearl white
];

export const CelebrationCanvas = forwardRef<CelebrationCanvasHandle, { active: boolean }>(
  ({ active }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const piecesRef = useRef<ConfettiPiece[]>([]);
    const rafRef = useRef<number | null>(null);

    const addPieces = (newPieces: ConfettiPiece[]) => {
      piecesRef.current.push(...newPieces);
      // Cap total particles for smooth 60fps performance
      if (piecesRef.current.length > 320) {
        piecesRef.current.splice(0, piecesRef.current.length - 320);
      }
    };

    useImperativeHandle(ref, () => ({
      burstConfetti(originXRatio = 0.5, originYRatio = 0.45, count = 75) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const ox = w * originXRatio;
        const oy = h * originYRatio;
        const burst: ConfettiPiece[] = [];
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 4 + Math.random() * 11;
          burst.push({
            x: ox,
            y: oy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 4.5,
            size: 5 + Math.random() * 6,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.22,
            color:
              PASTEL_CONFETTI_COLORS[
                Math.floor(Math.random() * PASTEL_CONFETTI_COLORS.length)
              ],
            opacity: 1,
            shape: i % 5 === 0 ? 'star' : i % 2 === 0 ? 'rect' : 'circle',
            gravity: 0.22,
            drag: 0.985,
          });
        }
        addPieces(burst);
      },
      rainConfetti(count = 55) {
        const w = window.innerWidth;
        const rain: ConfettiPiece[] = [];
        for (let i = 0; i < count; i++) {
          rain.push({
            x: Math.random() * w,
            y: -20 - Math.random() * 160,
            vx: (Math.random() - 0.5) * 2.2,
            vy: 2.2 + Math.random() * 3.5,
            size: 5 + Math.random() * 6,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.14,
            color:
              PASTEL_CONFETTI_COLORS[
                Math.floor(Math.random() * PASTEL_CONFETTI_COLORS.length)
              ],
            opacity: 0.95,
            shape: i % 4 === 0 ? 'star' : i % 2 === 0 ? 'rect' : 'circle',
            gravity: 0.05,
            drag: 0.995,
          });
        }
        addPieces(rain);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize);

      let frame = 0;
      const render = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        if (active && !prefersReducedMotion && frame % 16 === 0 && piecesRef.current.length < 48) {
          // Gentle ambient sparkle / confetti drift
          piecesRef.current.push({
            x: Math.random() * w,
            y: -15,
            vx: (Math.random() - 0.5) * 1.1,
            vy: 1.2 + Math.random() * 1.8,
            size: 4 + Math.random() * 4,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.08,
            color:
              PASTEL_CONFETTI_COLORS[
                Math.floor(Math.random() * PASTEL_CONFETTI_COLORS.length)
              ],
            opacity: 0.78,
            shape: frame % 32 === 0 ? 'star' : 'circle',
            gravity: 0.015,
            drag: 0.998,
          });
        }

        const list = piecesRef.current;
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.vRot;

          if (p.y > h + 40) {
            list.splice(i, 1);
            continue;
          }

          if (p.y > h * 0.85) {
            p.opacity *= 0.96;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.fillStyle = p.color;

          if (p.shape === 'rect') {
            ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
          } else if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Four-point sparkle star
            ctx.beginPath();
            const r = p.size * 0.65;
            ctx.moveTo(0, -r);
            ctx.quadraticCurveTo(0, 0, r, 0);
            ctx.quadraticCurveTo(0, 0, 0, r);
            ctx.quadraticCurveTo(0, 0, -r, 0);
            ctx.quadraticCurveTo(0, 0, 0, -r);
            ctx.fill();
          }
          ctx.restore();
        }

        frame++;
        rafRef.current = requestAnimationFrame(render);
      };

      rafRef.current = requestAnimationFrame(render);
      return () => {
        window.removeEventListener('resize', resize);
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }, [active]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
      />
    );
  }
);

CelebrationCanvas.displayName = 'CelebrationCanvas';
