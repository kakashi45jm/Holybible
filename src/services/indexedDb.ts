import { BIBLE_BOOKS } from '../data/bibleMetadata';
import type {
  BibleBookContent,
  BibleTranslation,
  BookmarkItem,
  ChatMessage,
  CollectionItem,
  CustomTopicItem,
  DevotionalEntry,
  HighlightItem,
  NoteItem,
  PrayerItem,
  ReadingHistoryItem,
  SearchResultHit,
  StoredBibleBook,
} from '../types/holyWord';

const DB_NAME = 'holy-word-db';
const DB_VERSION = 2;

const STORES = {
  BIBLE_BOOKS: 'bibleBooks',
  BOOKMARKS: 'bookmarks',
  HIGHLIGHTS: 'highlights',
  NOTES: 'notes',
  COLLECTIONS: 'collections',
  HISTORY: 'history',
  PRAYERS: 'prayers',
  DEVOTIONALS: 'devotionals',
  CHAT_MESSAGES: 'chatMessages',
  TOPICS: 'topics',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.BIBLE_BOOKS)) {
        const store = db.createObjectStore(STORES.BIBLE_BOOKS, { keyPath: 'key' });
        store.createIndex('translation', 'translation', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.BOOKMARKS)) {
        db.createObjectStore(STORES.BOOKMARKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.HIGHLIGHTS)) {
        db.createObjectStore(STORES.HIGHLIGHTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.NOTES)) {
        db.createObjectStore(STORES.NOTES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.COLLECTIONS)) {
        db.createObjectStore(STORES.COLLECTIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.HISTORY)) {
        db.createObjectStore(STORES.HISTORY, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.PRAYERS)) {
        db.createObjectStore(STORES.PRAYERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.DEVOTIONALS)) {
        db.createObjectStore(STORES.DEVOTIONALS, { keyPath: 'dateKey' });
      }
      if (!db.objectStoreNames.contains(STORES.CHAT_MESSAGES)) {
        db.createObjectStore(STORES.CHAT_MESSAGES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.TOPICS)) {
        db.createObjectStore(STORES.TOPICS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });

  return dbPromise;
}

async function getAll<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

async function getOne<T>(storeName: string, key: string): Promise<T | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function putOne<T>(storeName: string, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteOne(storeName: string, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function clearStore(storeName: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getCachedBibleBook(
  translation: BibleTranslation,
  abbrev: string
): Promise<StoredBibleBook | undefined> {
  return getOne<StoredBibleBook>(STORES.BIBLE_BOOKS, `${translation}:${abbrev.toLowerCase()}`);
}

export async function saveBibleBookToCache(
  translation: BibleTranslation,
  book: BibleBookContent
): Promise<StoredBibleBook> {
  const entry: StoredBibleBook = {
    ...book,
    abbrev: book.abbrev.toLowerCase(),
    key: `${translation}:${book.abbrev.toLowerCase()}`,
    translation,
    downloadedAt: Date.now(),
  };
  await putOne(STORES.BIBLE_BOOKS, entry);
  return entry;
}

export async function loadBibleBook(
  translation: BibleTranslation,
  abbrev: string,
  autoCache = true
): Promise<{ book: BibleBookContent; source: 'offline-db' | 'network' }> {
  const normalized = abbrev.toLowerCase();
  const cached = await getCachedBibleBook(translation, normalized);
  if (cached) {
    return { book: cached, source: 'offline-db' };
  }

  const response = await fetch(`/bible/${translation}/${normalized}.json`);
  if (!response.ok) {
    throw new Error('This book is not downloaded for offline reading yet.');
  }
  const data = (await response.json()) as BibleBookContent;
  if (autoCache) {
    await saveBibleBookToCache(translation, data);
  }
  return { book: data, source: 'network' };
}

export async function getDownloadedBookKeys(translation?: BibleTranslation): Promise<string[]> {
  const all = await getAll<StoredBibleBook>(STORES.BIBLE_BOOKS);
  if (!translation) return all.map((b) => b.key);
  return all.filter((b) => b.translation === translation).map((b) => b.abbrev);
}

export async function downloadTranslationForOffline(
  translation: BibleTranslation,
  onProgress?: (completed: number, total: number, currentBookName: string) => void
): Promise<number> {
  const existingKeys = new Set(await getDownloadedBookKeys(translation));
  const total = BIBLE_BOOKS.length;
  let completed = 0;

  for (const meta of BIBLE_BOOKS) {
    if (existingKeys.has(meta.abbrev)) {
      completed++;
      onProgress?.(completed, total, meta.name);
      continue;
    }
    const res = await fetch(`/bible/${translation}/${meta.abbrev}.json`);
    if (!res.ok) {
      throw new Error(`Failed to download ${meta.name}`);
    }
    const data = (await res.json()) as BibleBookContent;
    await saveBibleBookToCache(translation, data);
    completed++;
    onProgress?.(completed, total, meta.name);
  }
  return completed;
}

export async function clearOfflineBooks(translation?: BibleTranslation): Promise<void> {
  if (!translation) {
    await clearStore(STORES.BIBLE_BOOKS);
    return;
  }
  const all = await getAll<StoredBibleBook>(STORES.BIBLE_BOOKS);
  for (const b of all) {
    if (b.translation === translation) {
      await deleteOne(STORES.BIBLE_BOOKS, b.key);
    }
  }
}

export async function searchOfflineCachedBooks(
  query: string,
  translation: BibleTranslation,
  limit = 60
): Promise<{ totalMatches: number; searchedBooksCount: number; results: SearchResultHit[] }> {
  const all = await getAll<StoredBibleBook>(STORES.BIBLE_BOOKS);
  const matchingTranslation = all.filter((b) => b.translation === translation);
  const qLower = query.trim().toLowerCase();
  const results: SearchResultHit[] = [];
  let totalMatches = 0;

  for (const book of matchingTranslation) {
    for (let cIdx = 0; cIdx < book.chapters.length; cIdx++) {
      const ch = book.chapters[cIdx];
      for (let vIdx = 0; vIdx < ch.length; vIdx++) {
        const text = ch[vIdx];
        if (text.toLowerCase().includes(qLower)) {
          totalMatches++;
          if (results.length < limit) {
            results.push({
              abbrev: book.abbrev,
              bookName: book.name,
              chapter: cIdx + 1,
              verse: vIdx + 1,
              text,
            });
          }
        }
      }
    }
  }

  return {
    totalMatches,
    searchedBooksCount: matchingTranslation.length,
    results,
  };
}

// Bookmarks, Highlights, Notes, Collections
export async function getAllBookmarks(): Promise<BookmarkItem[]> {
  const items = await getAll<BookmarkItem>(STORES.BOOKMARKS);
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveBookmark(item: BookmarkItem): Promise<void> {
  await putOne(STORES.BOOKMARKS, item);
}

export async function removeBookmark(id: string): Promise<void> {
  await deleteOne(STORES.BOOKMARKS, id);
}

export async function getAllHighlights(): Promise<HighlightItem[]> {
  const items = await getAll<HighlightItem>(STORES.HIGHLIGHTS);
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveHighlight(item: HighlightItem): Promise<void> {
  await putOne(STORES.HIGHLIGHTS, item);
}

export async function removeHighlight(id: string): Promise<void> {
  await deleteOne(STORES.HIGHLIGHTS, id);
}

export async function getAllNotes(): Promise<NoteItem[]> {
  const items = await getAll<NoteItem>(STORES.NOTES);
  return items.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveNote(item: NoteItem): Promise<void> {
  await putOne(STORES.NOTES, item);
}

export async function removeNote(id: string): Promise<void> {
  await deleteOne(STORES.NOTES, id);
}

export async function getAllCollections(): Promise<CollectionItem[]> {
  const items = await getAll<CollectionItem>(STORES.COLLECTIONS);
  if (items.length === 0) {
    const defaults: CollectionItem[] = [
      { id: 'favorites', name: 'Favorites', description: 'Cherished verses close to heart', createdAt: Date.now() },
      { id: 'comfort', name: 'Comfort & Peace', description: 'Promises for anxious or quiet moments', createdAt: Date.now() + 1 },
      { id: 'study', name: 'Deep Study', description: 'Passages for deeper meditation', createdAt: Date.now() + 2 },
    ];
    for (const d of defaults) {
      await putOne(STORES.COLLECTIONS, d);
    }
    return defaults;
  }
  return items.sort((a, b) => a.createdAt - b.createdAt);
}

export async function saveCollection(item: CollectionItem): Promise<void> {
  await putOne(STORES.COLLECTIONS, item);
}

export async function removeCollection(id: string): Promise<void> {
  await deleteOne(STORES.COLLECTIONS, id);
}

// History
export async function getReadingHistory(): Promise<ReadingHistoryItem[]> {
  const items = await getAll<ReadingHistoryItem>(STORES.HISTORY);
  return items.sort((a, b) => b.visitedAt - a.visitedAt).slice(0, 30);
}

export async function recordReadingHistory(item: ReadingHistoryItem): Promise<void> {
  await putOne(STORES.HISTORY, item);
}

export async function clearReadingHistory(): Promise<void> {
  await clearStore(STORES.HISTORY);
}

// Prayers
export async function getAllPrayers(): Promise<PrayerItem[]> {
  const items = await getAll<PrayerItem>(STORES.PRAYERS);
  return items.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function savePrayer(item: PrayerItem): Promise<void> {
  await putOne(STORES.PRAYERS, item);
}

export async function removePrayer(id: string): Promise<void> {
  await deleteOne(STORES.PRAYERS, id);
}

// Devotionals cache
export async function saveDevotionalToCache(entry: DevotionalEntry): Promise<void> {
  await putOne(STORES.DEVOTIONALS, entry);
}

export async function getCachedDevotionals(): Promise<DevotionalEntry[]> {
  return getAll<DevotionalEntry>(STORES.DEVOTIONALS);
}

// AI Chat local thread
export async function getSavedChatMessages(): Promise<ChatMessage[]> {
  const items = await getAll<ChatMessage>(STORES.CHAT_MESSAGES);
  return items.sort((a, b) => a.timestamp - b.timestamp);
}

export async function saveChatMessage(msg: ChatMessage): Promise<void> {
  await putOne(STORES.CHAT_MESSAGES, msg);
}

export async function clearSavedChatMessages(): Promise<void> {
  await clearStore(STORES.CHAT_MESSAGES);
}

// Custom Topics
export async function getAllCustomTopics(): Promise<CustomTopicItem[]> {
  const items = await getAll<CustomTopicItem>(STORES.TOPICS);
  return items.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveCustomTopic(item: CustomTopicItem): Promise<void> {
  await putOne(STORES.TOPICS, item);
}

export async function removeCustomTopic(id: string): Promise<void> {
  await deleteOne(STORES.TOPICS, id);
}

// Backup export/import
export async function exportUserLibraryData(): Promise<string> {
  const [bookmarks, highlights, notes, collections, history, prayers, topics] = await Promise.all([
    getAllBookmarks(),
    getAllHighlights(),
    getAllNotes(),
    getAllCollections(),
    getReadingHistory(),
    getAllPrayers(),
    getAllCustomTopics(),
  ]);
  return JSON.stringify(
    {
      app: 'HOLY WORD',
      exportedAt: new Date().toISOString(),
      bookmarks,
      highlights,
      notes,
      collections,
      history,
      prayers,
      topics,
    },
    null,
    2
  );
}

export async function importUserLibraryData(jsonString: string): Promise<{ importedCount: number }> {
  const parsed = JSON.parse(jsonString) as Partial<{
    bookmarks: BookmarkItem[];
    highlights: HighlightItem[];
    notes: NoteItem[];
    collections: CollectionItem[];
    prayers: PrayerItem[];
    topics: CustomTopicItem[];
  }>;

  let importedCount = 0;
  for (const col of parsed.collections || []) {
    if (col?.id && col?.name) {
      await saveCollection(col);
      importedCount++;
    }
  }
  for (const bm of parsed.bookmarks || []) {
    if (bm?.id && bm?.abbrev) {
      await saveBookmark(bm);
      importedCount++;
    }
  }
  for (const hl of parsed.highlights || []) {
    if (hl?.id && hl?.abbrev) {
      await saveHighlight(hl);
      importedCount++;
    }
  }
  for (const note of parsed.notes || []) {
    if (note?.id && note?.abbrev) {
      await saveNote(note);
      importedCount++;
    }
  }
  for (const prayer of parsed.prayers || []) {
    if (prayer?.id && prayer?.title) {
      await savePrayer(prayer);
      importedCount++;
    }
  }
  for (const topic of parsed.topics || []) {
    if (topic?.id && topic?.title) {
      await saveCustomTopic(topic);
      importedCount++;
    }
  }
  return { importedCount };
}
