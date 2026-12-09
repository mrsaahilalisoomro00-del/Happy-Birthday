import { useEffect, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { BirthdayMusicEngine } from '../utils/celebrationMusic';

interface RecipientMusicVisualizerProps {
  engine: BirthdayMusicEngine;
  isPlaying: boolean;
  isMuted: boolean;
  trackLabel: string;
  accentGradient: string;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

export function RecipientMusicVisualizer({
  engine,
  isPlaying,
  isMuted,
  trackLabel,
  accentGradient,
  onTogglePlay,
  onToggleMute,
}: RecipientMusicVisualizerProps) {
  const [bands, setBands] = useState<number[]>(() => new Array<number>(14).fill(0.18));

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      setBands(engine.getVisualizerBands(14));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [engine]);

  return (
    <div
      role="region"
      aria-label="Birthday song player and visualizer"
      className="fixed bottom-4 right-4 z-30 h-12 px-3.5 rounded-full glass-card flex items-center gap-3 max-w-[calc(100vw-2rem)]"
    >
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause birthday song' : 'Play birthday song'}
        className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 cursor-pointer transition-transform hover:scale-105"
        style={{ background: accentGradient }}
      >
        {isPlaying ? (
          <Pause className="w-3.5 h-3.5" />
        ) : (
          <Play className="w-3.5 h-3.5 ml-0.5" />
        )}
      </button>

      {/* Animated Equalizer Visualizer */}
      <div
        aria-hidden="true"
        className="flex items-end gap-0.5 h-6 px-1 shrink-0"
      >
        {bands.map((level, idx) => (
          <span
            key={idx}
            className="w-1 rounded-full transition-transform duration-75 origin-bottom"
            style={{
              height: '22px',
              transform: `scaleY(${Math.max(0.18, level)})`,
              background:
                idx % 3 === 0
                  ? '#d9467a'
                  : idx % 3 === 1
                  ? '#a855f7'
                  : '#f59e0b',
            }}
          />
        ))}
      </div>

      <span className="hidden sm:inline text-xs font-medium text-plum-950 truncate max-w-[145px]">
        {trackLabel}
      </span>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute music' : 'Mute music'}
        className="w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-plum-950 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-rose-deep" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
