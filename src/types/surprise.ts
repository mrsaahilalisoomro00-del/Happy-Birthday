export type BirthdayThemeId =
  | 'pastel-dream'
  | 'lavender-glow'
  | 'champagne-rose'
  | 'starlight-velvet';

export type BackgroundColorId =
  | 'blush-pink'
  | 'soft-lavender'
  | 'champagne-gold'
  | 'royal-plum';

export interface ThemeOption {
  id: BirthdayThemeId;
  label: string;
  description: string;
  accentGradient: string;
  badgeColor: string;
  glowColor: string;
  particleColors: string[];
}

export interface BackgroundOption {
  id: BackgroundColorId;
  label: string;
  swatch: string;
  welcomeBackground: string;
  celebrationBackground: string;
  isDark?: boolean;
}

export interface UploadedPhotoDraft {
  id: string;
  dataUrl: string;
  caption: string;
  fileName: string;
}

export interface UploadedAudioDraft {
  name: string;
  mimeType: string;
  chunks: string[];
  previewUrl: string;
}

export interface BirthdaySurpriseRecord {
  id: string;
  recipientName: string;
  senderName: string;
  birthdayMessage: string;
  specialGiftMessage: string;
  theme: BirthdayThemeId;
  backgroundColor: BackgroundColorId;
  photoCount: number;
  hasCustomAudio: boolean;
  audioName: string;
  audioMimeType: string;
  audioChunkCount: number;
  creatorUid: string | null;
  createdAt?: unknown;
}

export interface SurprisePhoto {
  id: string;
  src: string;
  caption: string;
  order: number;
}

export interface FullBirthdaySurprise extends BirthdaySurpriseRecord {
  photos: SurprisePhoto[];
  audioDataUrl: string | null;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'pastel-dream',
    label: 'Pastel Dream',
    description: 'Soft rose, lilac & warm sunlit gold',
    accentGradient: 'linear-gradient(135deg, #d9467a 0%, #a855f7 100%)',
    badgeColor: '#ec4899',
    glowColor: 'rgba(244, 114, 182, 0.38)',
    particleColors: ['#F472B6', '#FBCFE8', '#C084FC', '#F5D27A', '#FFFFFF'],
  },
  {
    id: 'lavender-glow',
    label: 'Lavender Glow',
    description: 'Dreamy violet mist with pearl highlights',
    accentGradient: 'linear-gradient(135deg, #9333ea 0%, #c084fc 100%)',
    badgeColor: '#9333ea',
    glowColor: 'rgba(168, 85, 247, 0.4)',
    particleColors: ['#C084FC', '#DDD6FE', '#F9A8D4', '#FDE68A', '#FFFFFF'],
  },
  {
    id: 'champagne-rose',
    label: 'Champagne Rose',
    description: 'Burnished champagne gold & blush petals',
    accentGradient: 'linear-gradient(135deg, #c98a2c 0%, #d9467a 100%)',
    badgeColor: '#d97706',
    glowColor: 'rgba(245, 210, 122, 0.48)',
    particleColors: ['#F5D27A', '#FDE68A', '#F9A8D4', '#FBCFE8', '#FFFFFF'],
  },
  {
    id: 'starlight-velvet',
    label: 'Starlight Velvet',
    description: 'Evening celebration sparkles & soft gold',
    accentGradient: 'linear-gradient(135deg, #db2777 0%, #7c3aed 100%)',
    badgeColor: '#7c3aed',
    glowColor: 'rgba(217, 70, 122, 0.42)',
    particleColors: ['#FDE68A', '#F472B6', '#C4B5FD', '#FFFFFF', '#F5D27A'],
  },
];

export const BACKGROUND_OPTIONS: BackgroundOption[] = [
  {
    id: 'blush-pink',
    label: 'Blush Pink',
    swatch: 'linear-gradient(135deg, #ffe4ee 0%, #fbcfe8 100%)',
    welcomeBackground:
      'radial-gradient(circle at 20% 20%, rgba(251, 207, 232, 0.7) 0%, transparent 46%), radial-gradient(circle at 80% 22%, rgba(221, 214, 254, 0.6) 0%, transparent 48%), radial-gradient(circle at 50% 82%, rgba(254, 243, 199, 0.6) 0%, transparent 52%), linear-gradient(160deg, #fff8fb 0%, #fdecf5 52%, #f5ecfc 100%)',
    celebrationBackground:
      'linear-gradient(180deg, #fff9fc 0%, #fdf0f7 48%, #f6effc 100%)',
  },
  {
    id: 'soft-lavender',
    label: 'Soft Lavender',
    swatch: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
    welcomeBackground:
      'radial-gradient(circle at 18% 24%, rgba(216, 180, 254, 0.6) 0%, transparent 48%), radial-gradient(circle at 82% 24%, rgba(251, 207, 232, 0.55) 0%, transparent 48%), radial-gradient(circle at 50% 82%, rgba(254, 243, 199, 0.55) 0%, transparent 50%), linear-gradient(160deg, #faf7ff 0%, #f3ecfe 52%, #fceff7 100%)',
    celebrationBackground:
      'linear-gradient(180deg, #fbf9ff 0%, #f3ecfc 50%, #fdf2f8 100%)',
  },
  {
    id: 'champagne-gold',
    label: 'Champagne Gold',
    swatch: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
    welcomeBackground:
      'radial-gradient(circle at 22% 20%, rgba(253, 230, 138, 0.55) 0%, transparent 48%), radial-gradient(circle at 80% 25%, rgba(251, 207, 232, 0.55) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(221, 214, 254, 0.5) 0%, transparent 50%), linear-gradient(160deg, #fffdf7 0%, #fef7e8 50%, #fcf0f7 100%)',
    celebrationBackground:
      'linear-gradient(180deg, #fffdf8 0%, #fdf5ea 50%, #f9effa 100%)',
  },
  {
    id: 'royal-plum',
    label: 'Royal Plum',
    swatch: 'linear-gradient(135deg, #4c1d95 0%, #831843 100%)',
    welcomeBackground:
      'radial-gradient(circle at 20% 20%, rgba(217, 70, 122, 0.35) 0%, transparent 46%), radial-gradient(circle at 80% 22%, rgba(168, 85, 247, 0.4) 0%, transparent 48%), radial-gradient(circle at 50% 82%, rgba(245, 210, 122, 0.25) 0%, transparent 50%), linear-gradient(160deg, #2b143c 0%, #3d1b4f 52%, #241033 100%)',
    celebrationBackground:
      'linear-gradient(180deg, #fff8fc 0%, #f8eefb 45%, #f2e8fb 100%)',
    isDark: true,
  },
];

export function getThemeOption(id: BirthdayThemeId): ThemeOption {
  return THEME_OPTIONS.find((t) => t.id === id) ?? THEME_OPTIONS[0];
}

export function getBackgroundOption(id: BackgroundColorId): BackgroundOption {
  return BACKGROUND_OPTIONS.find((b) => b.id === id) ?? BACKGROUND_OPTIONS[0];
}
