import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type {
  BackgroundColorId,
  BirthdaySurpriseRecord,
  BirthdayThemeId,
  FullBirthdaySurprise,
  SurprisePhoto,
  UploadedAudioDraft,
  UploadedPhotoDraft,
} from '../types/surprise';
import { isSafeMediaDataUrl } from '../utils/mediaValidation';

export interface CreateSurpriseInput {
  recipientName: string;
  senderName: string;
  birthdayMessage: string;
  specialGiftMessage: string;
  theme: BirthdayThemeId;
  backgroundColor: BackgroundColorId;
  photos: UploadedPhotoDraft[];
  audio: UploadedAudioDraft | null;
}

function generateUniqueSurpriseId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < bytes.length; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `bday_${suffix}`;
}

export async function createBirthdaySurprise(
  input: CreateSurpriseInput
): Promise<string> {
  const surpriseId = generateUniqueSurpriseId();
  const surprisePath = `surprises/${surpriseId}`;
  const surpriseRef = doc(db, 'surprises', surpriseId);

  const currentUser = auth.currentUser;
  const creatorUid =
    currentUser && currentUser.emailVerified ? currentUser.uid : null;

  const photos = input.photos.slice(0, 6);
  const audioChunks = input.audio ? input.audio.chunks.slice(0, 6) : [];

  const payload: Omit<BirthdaySurpriseRecord, 'id'> = {
    recipientName: input.recipientName.trim().slice(0, 60),
    senderName: input.senderName.trim().slice(0, 60),
    birthdayMessage: input.birthdayMessage.trim().slice(0, 2000),
    specialGiftMessage: input.specialGiftMessage.trim().slice(0, 1000),
    theme: input.theme,
    backgroundColor: input.backgroundColor,
    photoCount: photos.length,
    hasCustomAudio: Boolean(input.audio && audioChunks.length > 0),
    audioName: input.audio ? input.audio.name.slice(0, 120) : '',
    audioMimeType: input.audio ? input.audio.mimeType.slice(0, 64) : '',
    audioChunkCount: audioChunks.length,
    creatorUid,
    createdAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(surpriseRef, payload);

    photos.forEach((photo, index) => {
      const mediaId = `photo_${index}`;
      const mediaRef = doc(db, 'surprises', surpriseId, 'media', mediaId);
      batch.set(mediaRef, {
        kind: 'photo',
        order: index,
        caption: photo.caption.trim().slice(0, 140),
        dataUrl: photo.dataUrl,
        createdAt: serverTimestamp(),
      });
    });

    audioChunks.forEach((chunk, index) => {
      const mediaId = `audio_${index}`;
      const mediaRef = doc(db, 'surprises', surpriseId, 'media', mediaId);
      batch.set(mediaRef, {
        kind: 'audio',
        order: index,
        caption: input.audio?.name.slice(0, 140) || 'Birthday Audio',
        dataUrl: chunk,
        createdAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return surpriseId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, surprisePath);
  }
}

export async function fetchBirthdaySurpriseById(
  surpriseId: string
): Promise<FullBirthdaySurprise | null> {
  const cleanId = decodeURIComponent(surpriseId).trim();
  if (!/^[a-zA-Z0-9_-]{10,64}$/.test(cleanId)) {
    return null;
  }

  const surprisePath = `surprises/${cleanId}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'surprises', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, surprisePath);
  }

  if (!snap.exists()) {
    return null;
  }

  const data = snap.data() as Omit<BirthdaySurpriseRecord, 'id'>;
  const photos: SurprisePhoto[] = [];
  const audioParts: { order: number; chunk: string }[] = [];

  if (data.photoCount > 0 || data.hasCustomAudio) {
    const mediaPath = `surprises/${cleanId}/media`;
    try {
      const mediaQuery = query(
        collection(db, 'surprises', cleanId, 'media'),
        orderBy('order', 'asc'),
        limit(20)
      );
      const mediaSnap = await getDocs(mediaQuery);
      mediaSnap.forEach((docItem) => {
        const item = docItem.data() as {
          kind: 'photo' | 'audio';
          order: number;
          caption: string;
          dataUrl: string;
        };
        if (item.kind === 'photo' && isSafeMediaDataUrl(item.dataUrl, 'photo')) {
          photos.push({
            id: docItem.id,
            src: item.dataUrl,
            caption: item.caption || 'Memory',
            order: item.order,
          });
        } else if (item.kind === 'audio') {
          audioParts.push({ order: item.order, chunk: item.dataUrl });
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, mediaPath);
    }
  }

  photos.sort((a, b) => a.order - b.order);
  audioParts.sort((a, b) => a.order - b.order);
  const assembledAudio = audioParts.map((p) => p.chunk).join('');
  const safeAudio =
    assembledAudio && isSafeMediaDataUrl(assembledAudio, 'audio')
      ? assembledAudio
      : null;

  return {
    id: snap.id,
    ...data,
    photos,
    audioDataUrl: safeAudio,
  };
}

export async function listMySurprises(
  uid: string
): Promise<BirthdaySurpriseRecord[]> {
  const path = 'surprises';
  try {
    const q = query(
      collection(db, path),
      where('creatorUid', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BirthdaySurpriseRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteMySurprise(surpriseId: string): Promise<void> {
  const path = `surprises/${surpriseId}`;
  try {
    await deleteDoc(doc(db, 'surprises', surpriseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
