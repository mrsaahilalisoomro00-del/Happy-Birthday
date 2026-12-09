import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ChevronLeft, ChevronRight, ImagePlus, Trash2, X, ZoomIn } from 'lucide-react';
import type { MemoryPhoto } from '../config/birthdayConfig';

interface MemoriesGalleryProps {
  memories: MemoryPhoto[];
  onUploadFiles: (files: FileList) => Promise<void>;
  onDeleteMemory: (id: string) => void;
}

export function MemoriesGallery({
  memories,
  onUploadFiles,
  onDeleteMemory,
}: MemoriesGalleryProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % memories.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + memories.length) % memories.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, memories.length]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      await onUploadFiles(files);
    } finally {
      setIsUploading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  };

  const activePhoto =
    lightboxIndex !== null && memories[lightboxIndex]
      ? memories[lightboxIndex]
      : null;

  return (
    <section id="memories" className="relative py-16 sm:py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-sm font-medium text-plum-600 mb-2">
              Captured Moments
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-plum-950 text-balance">
              Beautiful Memories 📸
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleInputChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              style={{
                background: 'linear-gradient(135deg, #d9467a 0%, #a855f7 100%)',
              }}
            >
              <ImagePlus className="w-4 h-4" />
              <span>{isUploading ? 'Adding Photos...' : 'Upload Personal Photos'}</span>
            </button>
          </div>
        </div>

        {/* Drag & Drop Helper Strip */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`mb-8 rounded-2xl border border-dashed px-6 py-4 text-center text-sm transition-colors ${
            isDragging
              ? 'border-rose-deep bg-rose-50/80 text-plum-950'
              : 'border-purple-200 bg-white/50 text-plum-800/75'
          }`}
        >
          Drag and drop multiple pictures here, or click{' '}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="font-semibold text-rose-deep underline underline-offset-2 cursor-pointer"
          >
            Upload Personal Photos
          </button>{' '}
          to add them right into your local keepsake gallery.
        </div>

        {/* Gallery Grid */}
        {memories.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center">
            <p className="font-display text-xl text-plum-950 mb-2">
              Your gallery is waiting for its first memory
            </p>
            <p className="text-sm text-plum-800/75 mb-5">
              Upload one or more photos from your device to create a heartfelt collage.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-rose-deep cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>Choose Photos</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {memories.map((photo, index) => (
              <div
                key={photo.id}
                className="group relative glass-card rounded-2xl overflow-hidden transition-transform duration-300 hover:-translate-y-1.5"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`View ${photo.caption} in lightbox`}
                  className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 cursor-pointer"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-rose-100 via-lavender-mist to-amber-50">
                    {!brokenIds[photo.id] ? (
                      <img
                        src={photo.src}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-plum-800/75">
                        <ImagePlus className="w-7 h-7 mb-2 opacity-60" />
                        <span className="text-xs font-medium">{photo.caption}</span>
                      </div>
                    )}

                    {/* Subtle hover scrim + zoom icon */}
                    <div className="absolute inset-0 bg-gradient-to-t from-plum-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-end p-3">
                      <span className="w-8 h-8 rounded-full bg-white/90 text-plum-950 flex items-center justify-center shadow-sm">
                        <ZoomIn className="w-4 h-4" />
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-display text-base font-semibold text-plum-950 truncate">
                      {photo.caption}
                    </h3>
                    {photo.dateLabel && (
                      <p className="text-xs text-plum-600 mt-1 truncate">
                        {photo.dateLabel}
                      </p>
                    )}
                  </div>
                </button>

                {/* Remove button for user-uploaded or customizable memories */}
                <button
                  type="button"
                  onClick={() => onDeleteMemory(photo.id)}
                  aria-label={`Remove ${photo.caption}`}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-plum-800 hover:text-rose-deep hover:bg-white shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          className="fixed inset-0 z-50 bg-plum-950/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {memories.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + memories.length) % memories.length
                  );
                }}
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % memories.length);
                }}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.caption}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-auto max-w-full rounded-2xl shadow-2xl object-contain"
            />
            <div className="mt-4 text-center text-white">
              <p className="font-display text-xl font-medium">
                {activePhoto.caption}
              </p>
              <p className="text-xs text-rose-200/80 mt-1 tabular-nums">
                {lightboxIndex + 1} / {memories.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
