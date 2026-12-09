import type { CSSProperties } from 'react';

interface BalloonSpec {
  left: string;
  size: number;
  color: string;
  highlight: string;
  duration: string;
  delay: string;
}

const BALLOONS: BalloonSpec[] = [
  { left: '6%', size: 54, color: '#F7B7C8', highlight: '#FFE6EE', duration: '19s', delay: '0s' },
  { left: '16%', size: 42, color: '#D8B4FE', highlight: '#F3E8FF', duration: '23s', delay: '-6s' },
  { left: '28%', size: 48, color: '#FDE68A', highlight: '#FEF9C3', duration: '21s', delay: '-12s' },
  { left: '72%', size: 46, color: '#F9A8D4', highlight: '#FCE7F3', duration: '20s', delay: '-4s' },
  { left: '84%', size: 56, color: '#C4B5FD', highlight: '#EDE9FE', duration: '24s', delay: '-10s' },
  { left: '93%', size: 40, color: '#F5D27A', highlight: '#FFFBEB', duration: '18s', delay: '-15s' },
];

export function FloatingBalloons() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-10"
    >
      {BALLOONS.map((b, idx) => (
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
          <svg
            width={b.size}
            height={b.size * 1.85}
            viewBox="0 0 60 112"
            fill="none"
            className="drop-shadow-sm"
          >
            {/* String */}
            <path
              d="M30 68 C26 82, 34 94, 29 110"
              stroke="rgba(167, 139, 175, 0.55)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Knot */}
            <path d="M27 66 L33 66 L30 62 Z" fill={b.color} />
            {/* Balloon body */}
            <ellipse cx="30" cy="34" rx="24" ry="30" fill={b.color} fillOpacity="0.82" />
            {/* Soft specular highlight */}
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
  );
}
