import { useRef, type ChangeEvent } from 'react';
import { Music, Pause, Play, Upload } from 'lucide-react';

interface MusicPlayerDockProps {
  isPlaying: boolean;
  trackLabel: string;
  onTogglePlay: () => void;
  onUploadMusic: (file: File) => Promise<void>;
}

export function MusicPlayerDock({
  isPlaying,
  trackLabel,
  onTogglePlay,
  onUploadMusic,
}: MusicPlayerDockProps) {
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void onUploadMusic(file);
    }
    e.target.value = '';
  };

  return (
    <div
      role="region"
      aria-label="Birthday music player"
      className="fixed bottom-4 right-4 z-30 h-11 px-3 rounded-full glass-card flex items-center gap-2.5 max-w-[calc(100vw-2rem)]"
    >
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause birthday music' : 'Play birthday music'}
        className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0 cursor-pointer transition-transform hover:scale-105"
        style={{
          background: 'linear-gradient(135deg, #d9467a 0%, #a855f7 100%)',
        }}
      >
        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
      </button>

      <div className="flex items-center gap-1.5 min-w-0">
        <Music className="w-3.5 h-3.5 text-rose-deep shrink-0" />
        <span className="text-xs font-medium text-plum-950 truncate max-w-[115px] sm:max-w-[160px]">
          {trackLabel}
        </span>
      </div>

      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => audioInputRef.current?.click()}
        aria-label="Upload custom music file"
        title="Upload custom music (.mp3, .wav, .ogg)"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-plum-800 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Upload className="w-3 h-3" />
        <span className="hidden sm:inline">Upload</span>
      </button>
    </div>
  );
}
