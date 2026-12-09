import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  ImagePlus,
  Loader2,
  LogIn,
  LogOut,
  Music,
  Palette,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import {
  BACKGROUND_OPTIONS,
  getBackgroundOption,
  getThemeOption,
  THEME_OPTIONS,
  type BackgroundColorId,
  type BirthdaySurpriseRecord,
  type BirthdayThemeId,
  type UploadedAudioDraft,
  type UploadedPhotoDraft,
} from '../types/surprise';
import {
  validateAndChunkAudio,
  validateAndCompressImage,
} from '../utils/mediaValidation';
import {
  createBirthdaySurprise,
  deleteMySurprise,
  listMySurprises,
} from '../services/surpriseService';
import { ShareSurpriseScreen } from './ShareSurpriseScreen';

const DEFAULT_MESSAGE = `Happy Birthday to someone truly special! 🎂

May your life always be filled with happiness, love, laughter, and beautiful memories. May every dream come true and every new day bring you something wonderful.

You deserve all the happiness in the world. Keep smiling and shining. Have an unforgettable birthday! ❤️`;

const DEFAULT_SPECIAL_GIFT =
  'No matter where life takes us, I am endlessly grateful for every smile, memory, and bright moment we have shared. Wishing you your happiest year yet!';

export function CreatorDashboard() {
  const navigate = useNavigate();

  // Auth state (optional for creating, enables "My Surprises" management)
  const [user, setUser] = useState<User | null>(null);
  const [mySurprises, setMySurprises] = useState<BirthdaySurpriseRecord[]>([]);
  const [loadingSurprises, setLoadingSurprises] = useState(false);

  // Form state
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [birthdayMessage, setBirthdayMessage] = useState(DEFAULT_MESSAGE);
  const [specialGiftMessage, setSpecialGiftMessage] = useState(DEFAULT_SPECIAL_GIFT);
  const [theme, setTheme] = useState<BirthdayThemeId>('pastel-dream');
  const [backgroundColor, setBackgroundColor] =
    useState<BackgroundColorId>('blush-pink');
  const [photos, setPhotos] = useState<UploadedPhotoDraft[]>([]);
  const [audio, setAudio] = useState<UploadedAudioDraft | null>(null);

  // UI & submission state
  const [previewTab, setPreviewTab] = useState<'first-screen' | 'celebration'>(
    'first-screen'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [isProcessingMedia, setIsProcessingMedia] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdSurpriseId, setCreatedSurpriseId] = useState<string | null>(null);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        setLoadingSurprises(true);
        void listMySurprises(currentUser.uid)
          .then((list) => setMySurprises(list))
          .catch(() => setMySurprises([]))
          .finally(() => setLoadingSurprises(false));
      } else {
        setMySurprises([]);
      }
    });
    return unsub;
  }, []);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setFormError('Google sign-in was cancelled or blocked by your browser.');
    }
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setFormError(null);
    setMediaNotice(null);

    const remainingSlots = 6 - photos.length;
    if (remainingSlots <= 0) {
      setFormError('You can upload up to 6 birthday photos per surprise.');
      e.target.value = '';
      return;
    }

    setIsProcessingMedia(true);
    try {
      const selected = Array.from(files).slice(0, remainingSlots);
      const validPhotos: UploadedPhotoDraft[] = [];
      for (const file of selected) {
        const compressed = await validateAndCompressImage(file);
        validPhotos.push(compressed);
      }
      setPhotos((prev) => [...prev, ...validPhotos]);
      if (files.length > remainingSlots) {
        setMediaNotice('Added up to the maximum of 6 photos.');
      }
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not process selected photo.'
      );
    } finally {
      setIsProcessingMedia(false);
      e.target.value = '';
    }
  };

  const handleAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setMediaNotice(null);
    setIsProcessingMedia(true);
    try {
      const validated = await validateAndChunkAudio(file);
      if (audio?.previewUrl) {
        URL.revokeObjectURL(audio.previewUrl);
      }
      setAudio(validated);
      setMediaNotice(`Custom song "${validated.name}" validated and attached.`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not process selected audio file.'
      );
    } finally {
      setIsProcessingMedia(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedRecipient = recipientName.trim();
    const trimmedSender = senderName.trim();
    const trimmedMessage = birthdayMessage.trim();
    const trimmedGift = specialGiftMessage.trim();

    if (!trimmedRecipient) {
      setFormError("Please enter the birthday person's name.");
      return;
    }
    if (trimmedRecipient.length > 60) {
      setFormError("Birthday person's name must be 60 characters or fewer.");
      return;
    }
    if (!trimmedSender) {
      setFormError("Please enter the sender's name.");
      return;
    }
    if (!trimmedMessage) {
      setFormError('Please enter a personalized birthday message.');
      return;
    }
    if (!trimmedGift) {
      setFormError('Please enter a special gift note.');
      return;
    }

    setIsSubmitting(true);
    try {
      const id = await createBirthdaySurprise({
        recipientName: trimmedRecipient,
        senderName: trimmedSender,
        birthdayMessage: trimmedMessage,
        specialGiftMessage: trimmedGift,
        theme,
        backgroundColor,
        photos,
        audio,
      });

      setCreatedSurpriseId(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (user && user.emailVerified) {
        const refreshed = await listMySurprises(user.uid);
        setMySurprises(refreshed);
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? 'Could not save your birthday surprise. Please check your connection and try again.'
          : 'Unexpected error saving surprise.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSurprise = async (id: string) => {
    try {
      await deleteMySurprise(id);
      setMySurprises((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setFormError('Could not remove that surprise.');
    }
  };

  const activeTheme = getThemeOption(theme);
  const activeBg = getBackgroundOption(backgroundColor);
  const displayRecipient = recipientName.trim() || 'Sophia';
  const displaySender = senderName.trim() || 'Your Secret Admirer';

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          'linear-gradient(180deg, #fffafd 0%, #fcf4fa 48%, #f4edfc 100%)',
      }}
    >
      {/* Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 h-14 bg-white/80 backdrop-blur-md border-b border-rose-100">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="/"
            className="font-display text-lg font-semibold tracking-tight text-plum-950 whitespace-nowrap shrink-0"
          >
            Birthday Studio
          </a>

          <nav
            aria-label="Dashboard sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-plum-800/80"
          >
            <a
              href="#create-form"
              className="hover:text-rose-deep transition-colors whitespace-nowrap shrink-0"
            >
              Create
            </a>
            <a
              href="#live-preview"
              className="hover:text-rose-deep transition-colors whitespace-nowrap shrink-0"
            >
              Live Preview
            </a>
            {user && (
              <a
                href="#my-surprises"
                className="hover:text-rose-deep transition-colors whitespace-nowrap shrink-0"
              >
                My Surprises
              </a>
            )}
          </nav>

          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-plum-950 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-plum-950 hover:bg-plum-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {createdSurpriseId ? (
        <ShareSurpriseScreen
          surpriseId={createdSurpriseId}
          recipientName={displayRecipient}
          onOpenRecipientPage={(id) => navigate(`/birthday/${id}`)}
          onCreateAnother={() => {
            setCreatedSurpriseId(null);
            setRecipientName('');
            setSenderName('');
            setPhotos([]);
            if (audio?.previewUrl) URL.revokeObjectURL(audio.previewUrl);
            setAudio(null);
            setFormError(null);
            setMediaNotice(null);
          }}
        />
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          {/* Creator Hero Intro */}
          <div className="max-w-3xl mb-10">
            <p className="text-sm font-medium text-plum-600 mb-2">
              Creator Dashboard · Online Birthday Surprise Builder
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-plum-950 text-balance leading-[1.12] mb-3">
              Craft a Magical Birthday Surprise Link
            </h1>
            <p className="text-base text-plum-800/80 leading-relaxed">
              Personalize their name, heartfelt letter, photos, theme, and music. Share
              your private link on WhatsApp, Instagram, or Facebook—the recipient only
              sees the surprise reveal.
            </p>
          </div>

          {/* 2-Column Split: Form + Live Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Creation Form */}
            <form
              id="create-form"
              onSubmit={(e) => void handleSubmit(e)}
              className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 space-y-6"
            >
              {formError && (
                <div
                  role="alert"
                  className="rounded-2xl bg-rose-50 border border-rose-300 px-4 py-3 text-sm text-rose-800"
                >
                  {formError}
                </div>
              )}

              {mediaNotice && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900">
                  {mediaNotice}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="recipient-name"
                    className="block text-xs font-semibold text-plum-950 mb-1.5"
                  >
                    Birthday Person&rsquo;s Name *
                  </label>
                  <input
                    id="recipient-name"
                    type="text"
                    required
                    maxLength={60}
                    placeholder="e.g. Sophia"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-rose-200 text-sm text-plum-950 placeholder:text-plum-600/45 focus:outline-none focus:ring-2 focus:ring-rose-300"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sender-name"
                    className="block text-xs font-semibold text-plum-950 mb-1.5"
                  >
                    Sender&rsquo;s Name (From) *
                  </label>
                  <input
                    id="sender-name"
                    type="text"
                    required
                    maxLength={60}
                    placeholder="e.g. Alex"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-rose-200 text-sm text-plum-950 placeholder:text-plum-600/45 focus:outline-none focus:ring-2 focus:ring-rose-300"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="birthday-message"
                  className="block text-xs font-semibold text-plum-950 mb-1.5"
                >
                  Personalized Birthday Message *
                </label>
                <textarea
                  id="birthday-message"
                  rows={5}
                  required
                  maxLength={2000}
                  value={birthdayMessage}
                  onChange={(e) => setBirthdayMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/90 border border-rose-200 text-sm text-plum-950 leading-relaxed focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
                <p className="mt-1 text-right text-[11px] text-plum-600 tabular-nums">
                  {birthdayMessage.length} / 2000
                </p>
              </div>

              <div>
                <label
                  htmlFor="special-gift-message"
                  className="block text-xs font-semibold text-plum-950 mb-1.5"
                >
                  Secret Gift Box Note (Revealed on Gift Click) *
                </label>
                <textarea
                  id="special-gift-message"
                  rows={3}
                  required
                  maxLength={1000}
                  value={specialGiftMessage}
                  onChange={(e) => setSpecialGiftMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-rose-200 text-sm text-plum-950 leading-relaxed focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>

              {/* Photo Uploads */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-semibold text-plum-950">
                    Upload Birthday Person&rsquo;s Photos (Up to 6)
                  </label>
                  <span className="text-xs text-plum-600 tabular-nums">
                    {photos.length} / 6 added
                  </span>
                </div>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={(e) => void handlePhotoUpload(e)}
                  className="hidden"
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative rounded-2xl overflow-hidden bg-white border border-rose-200 shadow-xs"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={photo.dataUrl}
                          alt={photo.caption}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <input
                        type="text"
                        maxLength={60}
                        value={photo.caption}
                        aria-label="Photo caption"
                        onChange={(e) =>
                          setPhotos((prev) =>
                            prev.map((item) =>
                              item.id === photo.id
                                ? { ...item, caption: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs text-plum-950 bg-white border-t border-rose-100 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((item) => item.id !== photo.id))
                        }
                        aria-label={`Remove ${photo.caption}`}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-plum-950 hover:text-rose-deep flex items-center justify-center shadow-xs cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {photos.length < 6 && (
                    <button
                      type="button"
                      disabled={isProcessingMedia}
                      onClick={() => photoInputRef.current?.click()}
                      className="aspect-[4/3] rounded-2xl border border-dashed border-rose-300 bg-rose-50/50 hover:bg-rose-50 text-plum-800 flex flex-col items-center justify-center gap-1.5 p-3 transition-colors cursor-pointer"
                    >
                      <ImagePlus className="w-5 h-5 text-rose-deep" />
                      <span className="text-xs font-semibold">Add Photos</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Optional Music Upload */}
              <div>
                <label className="block text-xs font-semibold text-plum-950 mb-2">
                  Background Music (Optional — defaults to Happy Birthday Melody)
                </label>
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/webm"
                  onChange={(e) => void handleAudioUpload(e)}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-white/80 border border-rose-200">
                  <Music className="w-4 h-4 text-rose-deep shrink-0" />
                  <span className="text-xs sm:text-sm text-plum-950 flex-1 truncate">
                    {audio ? audio.name : 'Traditional Happy Birthday Chime Melody'}
                  </span>
                  <button
                    type="button"
                    disabled={isProcessingMedia}
                    onClick={() => audioInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-plum-950 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {audio ? 'Change Song' : 'Upload Song'}
                  </button>
                  {audio && (
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(audio.previewUrl);
                        setAudio(null);
                      }}
                      aria-label="Remove custom song"
                      className="p-1.5 rounded-lg text-plum-600 hover:text-rose-deep cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Theme & Background Color Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-plum-950 mb-2.5">
                    <Sparkles className="w-3.5 h-3.5 text-rose-deep" />
                    <span>Select Birthday Theme</span>
                  </label>
                  <div className="space-y-2">
                    {THEME_OPTIONS.map((opt) => {
                      const selected = theme === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTheme(opt.id)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                            selected
                              ? 'bg-white border-rose-deep shadow-xs'
                              : 'bg-white/60 border-rose-100 hover:bg-white'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-semibold text-plum-950">
                              {opt.label}
                            </p>
                            <p className="text-[11px] text-plum-600">
                              {opt.description}
                            </p>
                          </div>
                          <span
                            className="w-4 h-4 rounded-full shrink-0"
                            style={{ background: opt.accentGradient }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-plum-950 mb-2.5">
                    <Palette className="w-3.5 h-3.5 text-rose-deep" />
                    <span>Select Background Color</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {BACKGROUND_OPTIONS.map((bg) => {
                      const selected = backgroundColor === bg.id;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => setBackgroundColor(bg.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            selected
                              ? 'bg-white border-rose-deep shadow-xs'
                              : 'bg-white/60 border-rose-100 hover:bg-white'
                          }`}
                        >
                          <div
                            className="w-full h-9 rounded-lg mb-2 border border-black/5"
                            style={{ background: bg.swatch }}
                          />
                          <p className="text-xs font-semibold text-plum-950 truncate">
                            {bg.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.985 }}
                type="submit"
                disabled={isSubmitting || isProcessingMedia}
                className="w-full py-4 px-6 rounded-2xl text-base font-semibold text-white shadow-lg flex items-center justify-center gap-2.5 transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-65"
                style={{ background: activeTheme.accentGradient }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Creating Unique Surprise Link...</span>
                  </>
                ) : (
                  <>
                    <Gift className="w-5 h-5" />
                    <span>Create Birthday Surprise</span>
                  </>
                )}
              </motion.button>
            </form>

            {/* Right Column: Live Interactive Preview */}
            <aside
              id="live-preview"
              className="lg:col-span-5 lg:sticky lg:top-20 glass-card rounded-3xl p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-plum-950">
                    Live Preview
                  </h2>
                  <p className="text-xs text-plum-600">
                    Exact view {displayRecipient} will receive
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-rose-50 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('first-screen')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      previewTab === 'first-screen'
                        ? 'bg-white text-plum-950 shadow-xs'
                        : 'text-plum-600'
                    }`}
                  >
                    First Screen
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('celebration')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      previewTab === 'celebration'
                        ? 'bg-white text-plum-950 shadow-xs'
                        : 'text-plum-600'
                    }`}
                  >
                    Celebration
                  </button>
                </div>
              </div>

              {previewTab === 'first-screen' ? (
                <div
                  className="rounded-2xl p-6 min-h-[420px] flex flex-col items-center justify-center text-center relative overflow-hidden border border-white/70 shadow-inner"
                  style={{ background: activeBg.welcomeBackground }}
                >
                  {/* Preview balloons & stars */}
                  <div className="absolute top-6 left-6 w-7 h-9 rounded-full bg-rose-300/75 animate-float-slow" />
                  <div
                    className="absolute top-10 right-7 w-6 h-8 rounded-full bg-purple-300/75 animate-float-slow"
                    style={{ animationDelay: '-2s' }}
                  />
                  <Sparkles className="absolute bottom-10 left-8 w-4 h-4 text-amber-300 animate-twinkle" />
                  <Sparkles className="absolute top-1/3 right-10 w-4 h-4 text-rose-300 animate-twinkle" />

                  {/* Mini Gift Box */}
                  <div className="w-20 h-20 mb-6 flex flex-col items-center justify-end animate-float-slow">
                    <div className="flex items-end -mb-1">
                      <div className="w-5 h-3 rounded-full border-2 border-amber-300 bg-amber-100 -rotate-12" />
                      <div className="w-5 h-3 rounded-full border-2 border-amber-300 bg-amber-100 rotate-12" />
                    </div>
                    <div
                      className="w-20 h-4 rounded-md"
                      style={{ background: activeTheme.accentGradient }}
                    />
                    <div
                      className="w-16 h-12 rounded-b-xl relative overflow-hidden"
                      style={{ background: activeTheme.accentGradient }}
                    >
                      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 bg-amber-300" />
                    </div>
                  </div>

                  <span
                    className="inline-flex items-center justify-center px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-white shadow-lg"
                    style={{ background: activeTheme.accentGradient }}
                  >
                    OPEN YOUR SURPRISE 🎁
                  </span>
                </div>
              ) : (
                <div
                  className="rounded-2xl p-6 min-h-[420px] flex flex-col items-center text-center relative overflow-hidden border border-white/80 shadow-inner"
                  style={{ background: activeBg.celebrationBackground }}
                >
                  <p className="font-display text-xl sm:text-2xl font-bold text-plum-950 text-glow-gold mt-2 mb-1 text-balance">
                    HAPPY BIRTHDAY, {displayRecipient.toUpperCase()}! 🎂
                  </p>
                  <p className="text-xs text-plum-600 mb-4">From {displaySender}</p>

                  <div className="w-full rounded-2xl bg-white/85 border border-rose-100 p-4 text-left mb-4 shadow-xs">
                    <p className="font-display text-sm font-semibold text-rose-deep mb-1.5">
                      A Special Message For You ❤️
                    </p>
                    <p className="text-xs text-plum-950 leading-relaxed line-clamp-4 whitespace-pre-line">
                      {birthdayMessage}
                    </p>
                  </div>

                  {photos.length > 0 && (
                    <div className="w-full grid grid-cols-3 gap-2 mb-4">
                      {photos.slice(0, 3).map((p) => (
                        <img
                          key={p.id}
                          src={p.dataUrl}
                          alt={p.caption}
                          className="aspect-[4/3] w-full object-cover rounded-lg border border-white shadow-xs"
                        />
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-2">
                    <span
                      className="inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold text-white shadow-sm"
                      style={{ background: activeTheme.accentGradient }}
                    >
                      OPEN YOUR SPECIAL GIFT 💝
                    </span>
                  </div>
                </div>
              )}
            </aside>
          </div>

          {/* Saved Surprises List (for signed-in creators) */}
          {user && (
            <section id="my-surprises" className="mt-16">
              <h2 className="font-display text-2xl font-semibold text-plum-950 mb-4">
                Your Created Surprises
              </h2>
              {loadingSurprises ? (
                <p className="text-sm text-plum-600">Loading your surprises...</p>
              ) : mySurprises.length === 0 ? (
                <p className="text-sm text-plum-600">
                  Surprises you create while signed in will appear here for quick sharing.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {mySurprises.map((item) => {
                    const url = `${window.location.origin}/birthday/${item.id}`;
                    return (
                      <div
                        key={item.id}
                        className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <h3 className="font-display text-lg font-semibold text-plum-950">
                            {item.recipientName}
                          </h3>
                          <p className="text-xs text-plum-600 mt-0.5">
                            From {item.senderName} · {item.photoCount} photos
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard.writeText(url);
                              setCopiedRowId(item.id);
                              window.setTimeout(() => setCopiedRowId(null), 2000);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-plum-950 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer"
                          >
                            {copiedRowId === item.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedRowId === item.id ? 'Copied' : 'Copy'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => navigate(`/birthday/${item.id}`)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-plum-950 hover:bg-plum-800 cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Open</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDeleteSurprise(item.id)}
                            aria-label={`Delete surprise for ${item.recipientName}`}
                            className="ml-auto p-1.5 rounded-lg text-plum-600 hover:text-rose-deep cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>
      )}
    </div>
  );
}
