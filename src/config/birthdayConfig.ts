/**
 * ============================================================================
 * BIRTHDAY WISHES WEBSITE — EASY CUSTOMIZATION GUIDE
 * ============================================================================
 * You can personalize every detail either:
 *   1. Directly in the browser using the "Personalize" button in the top bar
 *      (changes, uploaded photos, and custom music save automatically in your
 *      browser with no backend required!), OR
 *   2. By editing the default values right here in this file:
 *
 *   - recipientName: Change "Sophia" to the birthday person's name.
 *   - senderName: Change "With all my love" or add your own name/signature.
 *   - birthdayMessage: Edit the main letter shown with typing animation.
 *   - surpriseMessage: Edit the heartfelt note revealed inside the Surprise Gift.
 *   - finalMessage: Edit the closing note on the Fireworks Finale screen.
 *   - DEFAULT_MEMORIES: Replace paths with your own images in /public/ or /src/assets/.
 *   - Music: Upload any .mp3/.wav/.ogg file via the Music Player or Personalize menu,
 *     or set customAudioUrl to a local file path placed in /public/music.mp3.
 * ============================================================================
 */

export interface MemoryPhoto {
  id: string;
  src: string;
  caption: string;
  dateLabel?: string;
  isDefault?: boolean;
}

export interface BirthdayConfig {
  recipientName: string;
  senderName: string;
  celebrationSubtitle: string;
  birthdayMessage: string;
  surpriseTitle: string;
  surpriseMessage: string;
  finalMessage: string;
  customAudioUrl?: string;
  customAudioName?: string;
}

export const DEFAULT_BIRTHDAY_CONFIG: BirthdayConfig = {
  recipientName: 'Sophia',
  senderName: 'Always cheering for you',
  celebrationSubtitle: 'Wishing you a year filled with golden mornings, quiet joys, and unforgettable moments.',
  birthdayMessage: `Happy Birthday to someone truly special! 🎂

May your life always be filled with happiness, love, laughter, and beautiful memories. May every dream come true and every new day bring you something wonderful.

You deserve all the happiness in the world. Keep smiling and shining. Have an unforgettable birthday! ❤️`,
  surpriseTitle: 'A Heartfelt Note Just for You',
  surpriseMessage:
    'No matter how many seasons pass, your kindness, warmth, and radiant spirit make every room brighter. Thank you for being such an extraordinary person in my life — here is to your happiest, brightest chapter yet!',
  finalMessage:
    'May the stars shine a little brighter for you tonight, and may every day ahead wrap you in love, laughter, and magic.',
};

export const DEFAULT_MEMORIES: MemoryPhoto[] = [
  {
    id: 'default-brunch',
    src: '/src/assets/images/memory_birthday_brunch_1796820278749.jpg',
    caption: 'Sunlit Birthday Morning',
    dateLabel: 'Warm wishes & sweet treats',
    isDefault: true,
  },
  {
    id: 'default-toast',
    src: '/src/assets/images/memory_golden_hour_toast_1796820278479.jpg',
    caption: 'Golden Hour Celebration',
    dateLabel: 'Cheers to another bright year',
    isDefault: true,
  },
  {
    id: 'default-gift',
    src: '/src/assets/images/memory_floral_gift_wrap_1796820277629.jpg',
    caption: 'Wrapped with Care',
    dateLabel: 'Little tokens of love',
    isDefault: true,
  },
  {
    id: 'default-evening',
    src: '/src/assets/images/memory_fairy_lights_evening_1796820278170.jpg',
    caption: 'Under the Fairy Lights',
    dateLabel: 'Unforgettable evenings together',
    isDefault: true,
  },
];
