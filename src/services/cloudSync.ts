import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type {
  BookmarkItem,
  CustomTopicItem,
  HighlightItem,
  NoteItem,
  PrayerItem,
  UserPreferences,
  UserProfileRecord,
} from '../types/holyWord';
import { db, handleFirestoreError, OperationType } from './firebase';

export const ADMIN_EMAIL = 'kakashi45jm@gmail.com';
const MAX_AVATAR_BYTES_CHARS = 175000;

export function isAdminAccount(user: User | null | undefined): boolean {
  return Boolean(
    user?.email &&
      user.email.trim().toLowerCase() === ADMIN_EMAIL &&
      user.emailVerified
  );
}

export function detectAuthProvider(user: User): 'google' | 'password' {
  const hasGoogle = user.providerData.some((p) => p.providerId === 'google.com');
  return hasGoogle ? 'google' : 'password';
}

/**
 * Resizes and center-crops any uploaded profile photo to a square 256x256 JPEG data URL
 * well under the 180KB Firestore document limit so it stays permanently saved across devices.
 */
export async function compressAvatarFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Unable to read image file.'));
      image.src = objectUrl;
    });

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas unavailable.');
    }

    const minSide = Math.min(img.width, img.height);
    const sx = Math.max(0, (img.width - minSide) / 2);
    const sy = Math.max(0, (img.height - minSide) / 2);
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

    let quality = 0.84;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (dataUrl.length > MAX_AVATAR_BYTES_CHARS && quality > 0.35) {
      quality -= 0.12;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    if (dataUrl.length > MAX_AVATAR_BYTES_CHARS) {
      throw new Error('Image is still too large after compression. Try a smaller photo.');
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function sanitizeDisplayName(raw: string | null | undefined, email?: string | null): string {
  const trimmed = (raw || '').trim().slice(0, 60);
  if (trimmed) return trimmed;
  if (email && email.includes('@')) {
    return email.split('@')[0].slice(0, 40) || 'Friend';
  }
  return 'Friend';
}

function mapDocToProfileRecord(uid: string, d: Record<string, unknown>): UserProfileRecord {
  return {
    uid: String(d.uid || uid),
    email: typeof d.email === 'string' ? d.email : undefined,
    authProvider:
      d.authProvider === 'google' || d.authProvider === 'password' ? d.authProvider : undefined,
    emailVerified: typeof d.emailVerified === 'boolean' ? d.emailVerified : undefined,
    hasBlueBadge: typeof d.hasBlueBadge === 'boolean' ? d.hasBlueBadge : false,
    banned: typeof d.banned === 'boolean' ? d.banned : false,
    displayName: typeof d.displayName === 'string' ? d.displayName : 'Friend',
    avatarDataUrl: typeof d.avatarDataUrl === 'string' ? d.avatarDataUrl : undefined,
    preferredTranslation: d.preferredTranslation as UserProfileRecord['preferredTranslation'],
    preferredTheme: d.preferredTheme as UserProfileRecord['preferredTheme'],
    language: typeof d.language === 'string' ? d.language : undefined,
    dailyGoalChapters: typeof d.dailyGoalChapters === 'number' ? d.dailyGoalChapters : undefined,
    streakDays: typeof d.streakDays === 'number' ? d.streakDays : undefined,
    totalChaptersCompleted:
      typeof d.totalChaptersCompleted === 'number' ? d.totalChaptersCompleted : undefined,
    dailyVerseNotification:
      typeof d.dailyVerseNotification === 'boolean' ? d.dailyVerseNotification : undefined,
    dailyReminderTime:
      typeof d.dailyReminderTime === 'string' ? d.dailyReminderTime : undefined,
    createdAt: tsToMillis(d.createdAt),
    updatedAt: tsToMillis(d.updatedAt),
  };
}

export async function fetchUserProfileDoc(uid: string): Promise<UserProfileRecord | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return mapDocToProfileRecord(uid, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserProfileDoc(
  user: User,
  prefs: UserPreferences,
  overrides?: { displayName?: string; avatarDataUrl?: string }
): Promise<UserProfileRecord> {
  const path = `users/${user.uid}`;
  const provider = detectAuthProvider(user);
  const emailVerified = Boolean(user.emailVerified);
  const existing = await fetchUserProfileDoc(user.uid);
  if (existing) {
    if (existing.banned) {
      return existing;
    }
    const patch: Record<string, unknown> = {};
    if (overrides?.displayName && overrides.displayName !== existing.displayName) {
      patch.displayName = sanitizeDisplayName(overrides.displayName, user.email);
    }
    if (overrides?.avatarDataUrl && overrides.avatarDataUrl !== existing.avatarDataUrl) {
      patch.avatarDataUrl = overrides.avatarDataUrl;
    }
    if (user.email && user.email !== existing.email) {
      patch.email = user.email.slice(0, 256);
    }
    if (existing.authProvider !== provider) {
      patch.authProvider = provider;
    }
    if (existing.emailVerified !== emailVerified) {
      patch.emailVerified = emailVerified;
    }
    if (Object.keys(patch).length > 0) {
      await updateUserProfileDoc(user.uid, patch as Partial<UserProfileRecord>);
      return { ...existing, ...patch };
    }
    return existing;
  }

  const displayName = sanitizeDisplayName(
    overrides?.displayName || user.displayName || (prefs.guestName !== 'Friend' ? prefs.guestName : ''),
    user.email
  );
  const avatarDataUrl =
    overrides?.avatarDataUrl ||
    (prefs.avatarDataUrl && prefs.avatarDataUrl.length <= MAX_AVATAR_BYTES_CHARS
      ? prefs.avatarDataUrl
      : '') ||
    (user.photoURL && user.photoURL.length <= 2000 ? user.photoURL : '');

  const payload: Record<string, unknown> = {
    uid: user.uid,
    authProvider: provider,
    emailVerified,
    hasBlueBadge: false,
    banned: false,
    displayName,
    preferredTranslation: prefs.translation,
    preferredTheme: prefs.theme,
    language: prefs.language,
    dailyGoalChapters: Math.max(1, Math.min(20, Math.round(prefs.dailyGoalChapters || 3))),
    streakDays: Math.max(0, Math.min(100000, Math.round(prefs.streakDays || 1))),
    totalChaptersCompleted: Math.max(
      0,
      Math.min(1000000, Math.round(prefs.totalChaptersCompleted || 0))
    ),
    dailyVerseNotification: Boolean(prefs.dailyVerseNotification),
    dailyReminderTime: (prefs.dailyReminderTime || '07:00').slice(0, 10),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (user.email) {
    payload.email = user.email.slice(0, 256);
  }
  if (avatarDataUrl) {
    payload.avatarDataUrl = avatarDataUrl;
  }

  try {
    await setDoc(doc(db, 'users', user.uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    uid: user.uid,
    email: user.email || undefined,
    authProvider: provider,
    emailVerified,
    hasBlueBadge: false,
    banned: false,
    displayName,
    avatarDataUrl: avatarDataUrl || undefined,
    preferredTranslation: prefs.translation,
    preferredTheme: prefs.theme,
    language: prefs.language,
    dailyGoalChapters: prefs.dailyGoalChapters,
    streakDays: prefs.streakDays,
    totalChaptersCompleted: prefs.totalChaptersCompleted,
    dailyVerseNotification: prefs.dailyVerseNotification,
    dailyReminderTime: prefs.dailyReminderTime,
  };
}

export async function updateUserProfileDoc(
  uid: string,
  patch: Partial<Omit<UserProfileRecord, 'uid'>>
): Promise<void> {
  const path = `users/${uid}`;
  const cleanPatch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.displayName !== undefined) {
    cleanPatch.displayName = sanitizeDisplayName(patch.displayName);
  }
  if (patch.email !== undefined) {
    cleanPatch.email = patch.email.slice(0, 256);
  }
  if (patch.authProvider !== undefined) {
    cleanPatch.authProvider = patch.authProvider;
  }
  if (patch.emailVerified !== undefined) {
    cleanPatch.emailVerified = Boolean(patch.emailVerified);
  }
  if (patch.avatarDataUrl !== undefined) {
    cleanPatch.avatarDataUrl = patch.avatarDataUrl.slice(0, MAX_AVATAR_BYTES_CHARS);
  }
  if (patch.preferredTranslation !== undefined) {
    cleanPatch.preferredTranslation = patch.preferredTranslation;
  }
  if (patch.preferredTheme !== undefined) {
    cleanPatch.preferredTheme = patch.preferredTheme;
  }
  if (patch.language !== undefined) {
    cleanPatch.language = patch.language.slice(0, 32);
  }
  if (patch.dailyGoalChapters !== undefined) {
    cleanPatch.dailyGoalChapters = Math.max(1, Math.min(20, Math.round(patch.dailyGoalChapters)));
  }
  if (patch.streakDays !== undefined) {
    cleanPatch.streakDays = Math.max(0, Math.min(100000, Math.round(patch.streakDays)));
  }
  if (patch.totalChaptersCompleted !== undefined) {
    cleanPatch.totalChaptersCompleted = Math.max(
      0,
      Math.min(1000000, Math.round(patch.totalChaptersCompleted))
    );
  }
  if (patch.dailyVerseNotification !== undefined) {
    cleanPatch.dailyVerseNotification = Boolean(patch.dailyVerseNotification);
  }
  if (patch.dailyReminderTime !== undefined) {
    cleanPatch.dailyReminderTime = patch.dailyReminderTime.slice(0, 10);
  }

  try {
    await updateDoc(doc(db, 'users', uid), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function pushBookmarkToCloud(uid: string, item: BookmarkItem): Promise<void> {
  const path = `users/${uid}/bookmarks/${item.id}`;
  try {
    const existing = await getDoc(doc(db, 'users', uid, 'bookmarks', item.id));
    if (existing.exists()) {
      await updateDoc(doc(db, 'users', uid, 'bookmarks', item.id), {
        collectionId: item.collectionId,
        text: item.text.slice(0, 4000),
        translation: item.translation,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'bookmarks', item.id), {
        ownerId: uid,
        id: item.id,
        abbrev: item.abbrev,
        bookName: item.bookName,
        chapter: Math.max(1, Math.round(item.chapter)),
        verse: Math.max(1, Math.round(item.verse)),
        translation: item.translation,
        text: item.text.slice(0, 4000),
        collectionId: item.collectionId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBookmarkFromCloud(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/bookmarks/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function pushHighlightToCloud(uid: string, item: HighlightItem): Promise<void> {
  const path = `users/${uid}/highlights/${item.id}`;
  try {
    const existing = await getDoc(doc(db, 'users', uid, 'highlights', item.id));
    if (existing.exists()) {
      await updateDoc(doc(db, 'users', uid, 'highlights', item.id), {
        color: item.color,
        text: item.text.slice(0, 4000),
        translation: item.translation,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'highlights', item.id), {
        ownerId: uid,
        id: item.id,
        abbrev: item.abbrev,
        bookName: item.bookName,
        chapter: Math.max(1, Math.round(item.chapter)),
        verse: Math.max(1, Math.round(item.verse)),
        translation: item.translation,
        text: item.text.slice(0, 4000),
        color: item.color,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteHighlightFromCloud(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/highlights/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'highlights', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function pushNoteToCloud(uid: string, item: NoteItem): Promise<void> {
  const path = `users/${uid}/notes/${item.id}`;
  const bodySafe = (item.body || '').trim().slice(0, 8000) || item.title.slice(0, 160) || 'Note';
  try {
    const existing = await getDoc(doc(db, 'users', uid, 'notes', item.id));
    if (existing.exists()) {
      await updateDoc(doc(db, 'users', uid, 'notes', item.id), {
        title: item.title.slice(0, 160),
        body: bodySafe,
        verseText: item.verseText.slice(0, 4000),
        translation: item.translation,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'notes', item.id), {
        ownerId: uid,
        id: item.id,
        abbrev: item.abbrev,
        bookName: item.bookName,
        chapter: Math.max(1, Math.round(item.chapter)),
        verse: Math.max(1, Math.round(item.verse)),
        translation: item.translation,
        verseText: item.verseText.slice(0, 4000),
        title: item.title.slice(0, 160),
        body: bodySafe,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNoteFromCloud(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/notes/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function pushPrayerToCloud(uid: string, item: PrayerItem): Promise<void> {
  const path = `users/${uid}/prayers/${item.id}`;
  const titleSafe = (item.title || '').trim().slice(0, 160) || 'Prayer';
  const bodySafe = (item.body || '').trim().slice(0, 8000) || titleSafe;
  try {
    const existing = await getDoc(doc(db, 'users', uid, 'prayers', item.id));
    if (existing.exists()) {
      await updateDoc(doc(db, 'users', uid, 'prayers', item.id), {
        title: titleSafe,
        body: bodySafe,
        category: item.category,
        answered: Boolean(item.answered),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'prayers', item.id), {
        ownerId: uid,
        id: item.id,
        title: titleSafe,
        body: bodySafe,
        category: item.category,
        answered: Boolean(item.answered),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePrayerFromCloud(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/prayers/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'prayers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function pushTopicToCloud(uid: string, item: CustomTopicItem): Promise<void> {
  const path = `users/${uid}/topics/${item.id}`;
  const titleSafe = (item.title || '').trim().slice(0, 80) || 'Topic';
  const subtitleSafe = (item.subtitle || '').trim().slice(0, 200);
  try {
    const existing = await getDoc(doc(db, 'users', uid, 'topics', item.id));
    if (existing.exists()) {
      await updateDoc(doc(db, 'users', uid, 'topics', item.id), {
        title: titleSafe,
        subtitle: subtitleSafe,
        passages: item.passages.slice(0, 50),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid, 'topics', item.id), {
        ownerId: uid,
        id: item.id,
        title: titleSafe,
        subtitle: subtitleSafe,
        passages: item.passages.slice(0, 50),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTopicFromCloud(uid: string, id: string): Promise<void> {
  const path = `users/${uid}/topics/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'topics', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function tsToMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof val === 'number') return val;
  return Date.now();
}

export interface CloudLibrarySnapshot {
  bookmarks: BookmarkItem[];
  highlights: HighlightItem[];
  notes: NoteItem[];
  prayers: PrayerItem[];
  topics: CustomTopicItem[];
}

export async function fetchCloudLibrary(uid: string): Promise<CloudLibrarySnapshot> {
  try {
    const [bmSnap, hlSnap, ntSnap, prSnap, tpSnap] = await Promise.all([
      getDocs(query(collection(db, 'users', uid, 'bookmarks'), where('ownerId', '==', uid), limit(100))),
      getDocs(query(collection(db, 'users', uid, 'highlights'), where('ownerId', '==', uid), limit(100))),
      getDocs(query(collection(db, 'users', uid, 'notes'), where('ownerId', '==', uid), limit(100))),
      getDocs(query(collection(db, 'users', uid, 'prayers'), where('ownerId', '==', uid), limit(100))),
      getDocs(query(collection(db, 'users', uid, 'topics'), where('ownerId', '==', uid), limit(50))),
    ]);

    return {
      bookmarks: bmSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: String(x.id || d.id),
          abbrev: String(x.abbrev),
          bookName: String(x.bookName),
          chapter: Number(x.chapter),
          verse: Number(x.verse),
          translation: x.translation,
          text: String(x.text),
          collectionId: String(x.collectionId || 'favorites'),
          createdAt: tsToMillis(x.createdAt),
        };
      }),
      highlights: hlSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: String(x.id || d.id),
          abbrev: String(x.abbrev),
          bookName: String(x.bookName),
          chapter: Number(x.chapter),
          verse: Number(x.verse),
          translation: x.translation,
          text: String(x.text),
          color: x.color,
          createdAt: tsToMillis(x.createdAt),
        };
      }),
      notes: ntSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: String(x.id || d.id),
          abbrev: String(x.abbrev),
          bookName: String(x.bookName),
          chapter: Number(x.chapter),
          verse: Number(x.verse),
          translation: x.translation,
          verseText: String(x.verseText),
          title: String(x.title),
          body: String(x.body),
          createdAt: tsToMillis(x.createdAt),
          updatedAt: tsToMillis(x.updatedAt),
        };
      }),
      prayers: prSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: String(x.id || d.id),
          title: String(x.title),
          body: String(x.body),
          category: x.category,
          answered: Boolean(x.answered),
          createdAt: tsToMillis(x.createdAt),
          updatedAt: tsToMillis(x.updatedAt),
        };
      }),
      topics: tpSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: String(x.id || d.id),
          title: String(x.title),
          subtitle: String(x.subtitle || ''),
          passages: Array.isArray(x.passages) ? x.passages : [],
          createdAt: tsToMillis(x.createdAt),
          updatedAt: tsToMillis(x.updatedAt),
        };
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${uid}`);
  }
}

export async function fetchAllUsersForAdmin(): Promise<UserProfileRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'users'), limit(100))
    );
    return snap.docs
      .map((d) => mapDocToProfileRecord(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function setUserModerationFlags(
  targetUid: string,
  patch: { hasBlueBadge?: boolean; banned?: boolean }
): Promise<void> {
  const path = `users/${targetUid}`;
  const cleanPatch: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.hasBlueBadge !== undefined) {
    cleanPatch.hasBlueBadge = Boolean(patch.hasBlueBadge);
  }
  if (patch.banned !== undefined) {
    cleanPatch.banned = Boolean(patch.banned);
  }
  try {
    await updateDoc(doc(db, 'users', targetUid), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
