import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { BookOpen, ImagePlus, Music, RotateCcw, Sliders, X } from 'lucide-react';
import type { BirthdayConfig } from '../config/birthdayConfig';

interface PersonalizeModalProps {
  isOpen: boolean;
  config: BirthdayConfig;
  onClose: () => void;
  onSaveConfig: (next: BirthdayConfig) => void;
  onUploadPhotos: (files: FileList) => Promise<void>;
  onUploadMusic: (file: File) => Promise<void>;
  onResetAll: () => Promise<void>;
}

export function PersonalizeModal({
  isOpen,
  config,
  onClose,
  onSaveConfig,
  onUploadPhotos,
  onUploadMusic,
  onResetAll,
}: PersonalizeModalProps) {
  const [activeTab, setActiveTab] = useState<'edit' | 'guide'>('edit');
  const [draft, setDraft] = useState<BirthdayConfig>(config);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const musicInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(config);
  }, [config, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void onUploadPhotos(e.target.files);
    }
    e.target.value = '';
  };

  const handleMusicChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void onUploadMusic(file);
    }
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Personalize birthday surprise"
      className="fixed inset-0 z-50 bg-plum-950/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-hidden shadow-2xl border border-rose-100 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-rose-100 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-plum-950">
            Personalize Birthday Surprise
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close personalization panel"
            className="w-9 h-9 rounded-full hover:bg-rose-50 text-plum-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="px-6 pt-4">
          <div className="inline-flex items-center gap-1 p-1 bg-rose-50 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'edit'
                  ? 'bg-white text-plum-950 shadow-xs'
                  : 'text-plum-600 hover:text-plum-950'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Customize Live</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-white text-plum-950 shadow-xs'
                  : 'text-plum-600 hover:text-plum-950'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Code Customization Guide</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'edit' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-plum-800 mb-1.5">
                    Birthday Person&rsquo;s Name
                  </label>
                  <input
                    type="text"
                    value={draft.recipientName}
                    onChange={(e) =>
                      setDraft({ ...draft, recipientName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-rose-200 text-sm text-plum-950 focus:outline-none focus:ring-2 focus:ring-rose-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-plum-800 mb-1.5">
                    From (Signature)
                  </label>
                  <input
                    type="text"
                    value={draft.senderName}
                    onChange={(e) =>
                      setDraft({ ...draft, senderName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-rose-200 text-sm text-plum-950 focus:outline-none focus:ring-2 focus:ring-rose-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-plum-800 mb-1.5">
                  Main Birthday Message (Typing Card)
                </label>
                <textarea
                  rows={5}
                  value={draft.birthdayMessage}
                  onChange={(e) =>
                    setDraft({ ...draft, birthdayMessage: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 text-sm text-plum-950 focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-plum-800 mb-1.5">
                  Special Surprise Gift Message
                </label>
                <textarea
                  rows={3}
                  value={draft.surpriseMessage}
                  onChange={(e) =>
                    setDraft({ ...draft, surpriseMessage: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 text-sm text-plum-950 focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-plum-800 mb-1.5">
                  Final Fireworks Screen Message
                </label>
                <textarea
                  rows={2}
                  value={draft.finalMessage}
                  onChange={(e) =>
                    setDraft({ ...draft, finalMessage: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 text-sm text-plum-950 focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>

              {/* Media Upload Shortcuts */}
              <div className="pt-2 border-t border-rose-100 flex flex-wrap items-center gap-3">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-plum-950 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-rose-deep" />
                  <span>Add Gallery Photos</span>
                </button>

                <input
                  ref={musicInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleMusicChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => musicInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-plum-950 bg-purple-50 hover:bg-purple-100 border border-purple-200 cursor-pointer"
                >
                  <Music className="w-4 h-4 text-purple-600" />
                  <span>Upload Custom Music</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4 text-sm text-plum-800 leading-relaxed">
              <p>
                Everything can be customized in two ways without any backend server:
                live in this browser (stored locally via localStorage and IndexedDB) or
                permanently in the source file{' '}
                <code className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-deep text-xs">
                  src/config/birthdayConfig.ts
                </code>
                .
              </p>

              <div className="rounded-2xl bg-rose-50/70 p-4 space-y-2 border border-rose-100">
                <h3 className="font-semibold text-plum-950">
                  1. Change Name &amp; Messages
                </h3>
                <p className="text-xs sm:text-sm">
                  Open <code className="font-mono">src/config/birthdayConfig.ts</code> and
                  edit <code className="font-mono">recipientName</code>,{' '}
                  <code className="font-mono">senderName</code>,{' '}
                  <code className="font-mono">birthdayMessage</code>,{' '}
                  <code className="font-mono">surpriseMessage</code>, and{' '}
                  <code className="font-mono">finalMessage</code> inside{' '}
                  <code className="font-mono">DEFAULT_BIRTHDAY_CONFIG</code>.
                </p>
              </div>

              <div className="rounded-2xl bg-purple-50/60 p-4 space-y-2 border border-purple-100">
                <h3 className="font-semibold text-plum-950">
                  2. Change Default Gallery Pictures
                </h3>
                <p className="text-xs sm:text-sm">
                  Use the <strong>Upload Personal Photos</strong> button in the gallery
                  for instant local uploads, or place your photos in{' '}
                  <code className="font-mono">public/images/</code> and update the{' '}
                  <code className="font-mono">DEFAULT_MEMORIES</code> array in{' '}
                  <code className="font-mono">src/config/birthdayConfig.ts</code>.
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50/70 p-4 space-y-2 border border-amber-100">
                <h3 className="font-semibold text-plum-950">
                  3. Change Background Music
                </h3>
                <p className="text-xs sm:text-sm">
                  A gentle built-in music-box birthday chime is included by default. Click{' '}
                  <strong>Upload</strong> on the bottom-right music player to use any local{' '}
                  <code className="font-mono">.mp3</code>,{' '}
                  <code className="font-mono">.wav</code>, or{' '}
                  <code className="font-mono">.ogg</code> song.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-rose-100 flex flex-wrap items-center justify-between gap-3 bg-rose-50/30">
          <button
            type="button"
            onClick={() => void onResetAll()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-plum-600 hover:text-rose-deep hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Defaults</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-plum-800 hover:bg-rose-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveConfig(draft);
                onClose();
              }}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-plum-950 hover:bg-plum-800 transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
