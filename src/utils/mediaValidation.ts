import type { UploadedAudioDraft, UploadedPhotoDraft } from '../types/surprise';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_AUDIO_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/mp4',
  'audio/aac',
  'audio/webm',
]);

const MAX_RAW_IMAGE_BYTES = 12 * 1024 * 1024; // 12 MB pre-compression limit
const MAX_COMPRESSED_DATAURL_CHARS = 480_000; // Safe margin below Firestore 1MB doc limit
const MAX_AUDIO_FILE_BYTES = 1.6 * 1024 * 1024; // ~1.6 MB raw audio -> ~2.1 MB base64 split into <=6 chunks
const AUDIO_CHUNK_SIZE = 380_000;

async function readMagicBytes(file: File, length = 12): Promise<Uint8Array> {
  const slice = file.slice(0, length);
  const buf = await slice.arrayBuffer();
  return new Uint8Array(buf);
}

function hasValidImageMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47)
    return true;
  // GIF: 47 49 46 38
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38)
    return true;
  // WEBP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }
  return false;
}

function hasValidAudioMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 4) return false;
  // ID3 tag (MP3) or MP3 frame sync (FF FB / FF F3 / FF F2)
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return true;
  if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) return true;
  // WAV: RIFF....WAVE
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46)
    return true;
  // OGG: OggS
  if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53)
    return true;
  // M4A/MP4: ....ftyp
  if (
    bytes.length >= 8 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return true;
  }
  // WebM / EBML: 1A 45 DF A3
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3)
    return true;
  // AAC ADTS: FF F1 or FF F9
  if (mimeType.includes('aac') && bytes[0] === 0xff && (bytes[1] === 0xf1 || bytes[1] === 0xf9))
    return true;

  return false;
}

export async function validateAndCompressImage(file: File): Promise<UploadedPhotoDraft> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error(`"${file.name}" is not a supported image format (JPEG, PNG, WebP, or GIF).`);
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error(`"${file.name}" exceeds the 12 MB image size limit.`);
  }

  const magic = await readMagicBytes(file, 12);
  if (!hasValidImageMagicBytes(magic)) {
    throw new Error(`"${file.name}" failed image file verification.`);
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });

  // Re-encode via canvas to normalize orientation, strip metadata, and ensure <=480KB
  const compressedDataUrl = await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error(`"${file.name}" is not a valid image.`));
    img.onload = () => {
      let maxDim = 1080;
      let quality = 0.8;
      let result = '';

      for (let attempt = 0; attempt < 4; attempt++) {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        result = canvas.toDataURL('image/jpeg', quality);
        if (result.length <= MAX_COMPRESSED_DATAURL_CHARS) {
          break;
        }
        maxDim = Math.round(maxDim * 0.78);
        quality = Math.max(0.5, quality - 0.1);
      }

      if (result.length > MAX_COMPRESSED_DATAURL_CHARS) {
        reject(new Error(`"${file.name}" could not be compressed safely under storage limits.`));
        return;
      }

      resolve(result);
    };
    img.src = rawDataUrl;
  });

  const cleanCaption =
    file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim()
      .slice(0, 60) || 'Birthday Memory';

  return {
    id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    dataUrl: compressedDataUrl,
    caption: cleanCaption,
    fileName: file.name,
  };
}

export async function validateAndChunkAudio(file: File): Promise<UploadedAudioDraft> {
  const extAllowed = /\.(mp3|wav|ogg|m4a|aac|webm)$/i.test(file.name);
  if (!ALLOWED_AUDIO_TYPES.has(file.type) && !extAllowed) {
    throw new Error(`"${file.name}" is not a supported audio format (MP3, WAV, OGG, M4A, AAC).`);
  }
  if (file.size > MAX_AUDIO_FILE_BYTES) {
    throw new Error(
      `"${file.name}" is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please choose an audio clip up to 1.6 MB.`
    );
  }

  const magic = await readMagicBytes(file, 12);
  if (!hasValidAudioMagicBytes(magic, file.type)) {
    throw new Error(`"${file.name}" failed audio file header verification.`);
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });

  const chunks: string[] = [];
  for (let offset = 0; offset < dataUrl.length; offset += AUDIO_CHUNK_SIZE) {
    chunks.push(dataUrl.slice(offset, offset + AUDIO_CHUNK_SIZE));
  }

  if (chunks.length > 6) {
    throw new Error(`"${file.name}" exceeds maximum chunk storage capacity.`);
  }

  const previewUrl = URL.createObjectURL(file);
  return {
    name: file.name.slice(0, 120),
    mimeType: (file.type || 'audio/mpeg').slice(0, 64),
    chunks,
    previewUrl,
  };
}

export function isSafeMediaDataUrl(url: string, kind: 'photo' | 'audio'): boolean {
  if (typeof url !== 'string') return false;
  if (kind === 'photo') {
    return /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url);
  }
  return /^data:audio\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/.test(url);
}
