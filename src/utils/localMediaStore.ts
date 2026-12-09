import {
  BirthdayConfig,
  DEFAULT_BIRTHDAY_CONFIG,
  DEFAULT_MEMORIES,
  MemoryPhoto,
} from '../config/birthdayConfig';

const CONFIG_STORAGE_KEY = 'birthday_surprise_config_v1';
const DB_NAME = 'birthday_surprise_media_db';
const DB_VERSION = 1;
const PHOTO_STORE = 'photos';
const AUDIO_STORE = 'audio';

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) {
        db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        db.createObjectStore(AUDIO_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function loadSavedConfig(): BirthdayConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_BIRTHDAY_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BirthdayConfig>;
    return { ...DEFAULT_BIRTHDAY_CONFIG, ...parsed };
  } catch {
    return DEFAULT_BIRTHDAY_CONFIG;
  }
}

export function saveConfig(config: BirthdayConfig): void {
  try {
    const toStore = { ...config };
    // Object URLs for audio are recreated from IndexedDB on load
    delete toStore.customAudioUrl;
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(toStore));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export async function loadSavedMemories(): Promise<MemoryPhoto[]> {
  try {
    const db = await openMediaDB();
    const customPhotos: MemoryPhoto[] = await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as MemoryPhoto[]) || []);
      req.onerror = () => reject(req.error);
    });
    return [...customPhotos, ...DEFAULT_MEMORIES];
  } catch {
    return DEFAULT_MEMORIES;
  }
}

export async function saveUploadedPhoto(photo: MemoryPhoto): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).put(photo);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback works in-memory for the current session
  }
}

export async function deleteUploadedPhoto(id: string): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore errors
  }
}

interface StoredAudioRecord {
  id: string;
  name: string;
  blob: Blob;
}

export async function saveCustomAudioFile(file: File): Promise<{ url: string; name: string }> {
  const url = URL.createObjectURL(file);
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE, 'readwrite');
      tx.objectStore(AUDIO_STORE).put({
        id: 'primary-music',
        name: file.name,
        blob: file,
      } satisfies StoredAudioRecord);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // In-memory object URL still works for the session
  }
  return { url, name: file.name };
}

export async function loadCustomAudioFile(): Promise<{ url: string; name: string } | null> {
  try {
    const db = await openMediaDB();
    const record: StoredAudioRecord | undefined = await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE, 'readonly');
      const req = tx.objectStore(AUDIO_STORE).get('primary-music');
      req.onsuccess = () => resolve(req.result as StoredAudioRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    if (record && record.blob) {
      return {
        url: URL.createObjectURL(record.blob),
        name: record.name,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearAllCustomMedia(): Promise<void> {
  try {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([PHOTO_STORE, AUDIO_STORE], 'readwrite');
      tx.objectStore(PHOTO_STORE).clear();
      tx.objectStore(AUDIO_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore errors
  }
}

export function fileToCompressedDataUrl(file: File, maxDim = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
