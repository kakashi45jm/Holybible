import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { BOOK_BY_ABBREV } from '../data/bibleMetadata';
import { getVerseOfTheDay } from '../data/curatedContent';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  compressAvatarFile,
  deleteBookmarkFromCloud,
  deleteHighlightFromCloud,
  deleteNoteFromCloud,
  deletePrayerFromCloud,
  deleteTopicFromCloud,
  ensureUserProfileDoc,
  fetchCloudLibrary,
  isAdminAccount,
  pushBookmarkToCloud,
  pushHighlightToCloud,
  pushNoteToCloud,
  pushPrayerToCloud,
  pushTopicToCloud,
  updateUserProfileDoc,
} from '../services/cloudSync';
import {
  dispatchVerseNotification,
  pickRandomDailyVerse,
} from '../services/dailyVerseNotifier';
import { auth, db, googleProvider, testFirestoreConnection } from '../services/firebase';
import {
  getAllBookmarks,
  getAllCollections,
  getAllCustomTopics,
  getAllHighlights,
  getAllNotes,
  getAllPrayers,
  getDownloadedBookKeys,
  getReadingHistory,
  recordReadingHistory,
  removeBookmark,
  removeCollection,
  removeCustomTopic,
  removeHighlight,
  removeNote,
  removePrayer,
  saveBookmark,
  saveCollection,
  saveCustomTopic,
  saveHighlight,
  saveNote,
  savePrayer,
} from '../services/indexedDb';
import { getTodayDateKey, loadPreferences, savePreferences } from '../services/preferences';
import type {
  AppTab,
  BibleTranslation,
  BookmarkItem,
  CollectionItem,
  CustomTopicItem,
  HighlightColor,
  HighlightItem,
  NoteItem,
  PrayerItem,
  ReadingHistoryItem,
  TopicPassage,
  UserPreferences,
  UserProfileRecord,
  VerseNotificationPayload,
} from '../types/holyWord';

interface ToastState {
  id: number;
  message: string;
}

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'That email is already registered. Please switch to Sign In.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). You can use Continue with Google right now, or enable Email/Password in Firebase Console.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

interface AppContextValue {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  prefs: UserPreferences;
  updatePrefs: (patch: Partial<UserPreferences>) => void;
  isOnline: boolean;
  // Auth & Permanent Profile
  authUser: User | null;
  authReady: boolean;
  userProfile: UserProfileRecord | null;
  isAdmin: boolean;
  isBannedAccount: boolean;
  adminPanelOpen: boolean;
  setAdminPanelOpen: (open: boolean) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (input: {
    email: string;
    password: string;
    displayName: string;
    avatarDataUrl?: string;
  }) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutAccount: () => Promise<void>;
  uploadProfileAvatar: (file: File) => Promise<void>;
  // Daily Random Verse Notification
  activeVerseBanner: VerseNotificationPayload | null;
  dismissVerseBanner: () => void;
  sendRandomVerseNotification: (askPermission?: boolean) => Promise<void>;
  // Library
  bookmarks: BookmarkItem[];
  highlights: HighlightItem[];
  notes: NoteItem[];
  collections: CollectionItem[];
  history: ReadingHistoryItem[];
  prayers: PrayerItem[];
  customTopics: CustomTopicItem[];
  downloadedKjvCount: number;
  downloadedBbeCount: number;
  downloadedTglCount: number;
  refreshDownloadedCounts: () => Promise<void>;
  // Navigation helpers
  readerTarget: { abbrev: string; chapter: number; verse?: number; nonce: number };
  openReader: (abbrev: string, chapter: number, verse?: number) => void;
  topicViewRequest: {
    topicIdOrTitle?: string;
    openAddForm?: boolean;
    nonce: number;
  } | null;
  openTopicsTab: (topicIdOrTitle?: string, openAddForm?: boolean) => void;
  clearTopicViewRequest: () => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  searchModalTab: 'topic' | 'matches';
  setSearchModalTab: (tab: 'topic' | 'matches') => void;
  openTopicsModal: (initialQuery?: string) => void;
  searchInitialQuery: string;
  setSearchInitialQuery: (q: string) => void;
  devotionalOpen: boolean;
  setDevotionalOpen: (open: boolean) => void;
  // Library mutations
  toggleBookmarkVerse: (input: {
    abbrev: string;
    bookName: string;
    chapter: number;
    verse: number;
    translation: BibleTranslation;
    text: string;
    collectionId?: string;
  }) => Promise<boolean>;
  deleteBookmarkById: (id: string) => Promise<void>;
  setVerseHighlight: (input: {
    abbrev: string;
    bookName: string;
    chapter: number;
    verse: number;
    translation: BibleTranslation;
    text: string;
    color: HighlightColor | null;
  }) => Promise<void>;
  upsertNote: (input: {
    id?: string;
    abbrev: string;
    bookName: string;
    chapter: number;
    verse: number;
    translation: BibleTranslation;
    verseText: string;
    title: string;
    body: string;
  }) => Promise<void>;
  deleteNoteById: (id: string) => Promise<void>;
  createCollection: (name: string, description: string) => Promise<CollectionItem>;
  deleteCollectionById: (id: string) => Promise<void>;
  upsertPrayer: (input: Partial<PrayerItem> & { title: string; body: string }) => Promise<void>;
  deletePrayerById: (id: string) => Promise<void>;
  createCustomTopic: (input: {
    title: string;
    subtitle: string;
    initialPassage?: TopicPassage;
  }) => Promise<CustomTopicItem>;
  addPassageToCustomTopic: (topicId: string, passage: TopicPassage) => Promise<void>;
  removePassageFromCustomTopic: (topicId: string, refStr: string) => Promise<void>;
  deleteCustomTopicById: (id: string) => Promise<void>;
  markChapterRead: (abbrev: string, chapter: number, translation: BibleTranslation) => Promise<void>;
  toggleFavoriteChapter: (abbrev: string, chapter: number) => void;
  refreshLibrary: () => Promise<void>;
  showToast: (message: string) => void;
  toast: ToastState | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  const isOnline = useOnlineStatus();

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const pendingSignupMetaRef = useRef<{ displayName?: string; avatarDataUrl?: string } | null>(null);
  const isAdmin = isAdminAccount(authUser);
  const isBannedAccount = Boolean(userProfile?.banned);

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [highlights, setHighlights] = useState<HighlightItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [history, setHistory] = useState<ReadingHistoryItem[]>([]);
  const [prayers, setPrayers] = useState<PrayerItem[]>([]);
  const [customTopics, setCustomTopics] = useState<CustomTopicItem[]>([]);
  const [downloadedKjvCount, setDownloadedKjvCount] = useState(0);
  const [downloadedBbeCount, setDownloadedBbeCount] = useState(0);
  const [downloadedTglCount, setDownloadedTglCount] = useState(0);

  const [readerTarget, setReaderTarget] = useState<{
    abbrev: string;
    chapter: number;
    verse?: number;
    nonce: number;
  }>({
    abbrev: prefs.lastRead.abbrev || 'jo',
    chapter: prefs.lastRead.chapter || 1,
    verse: prefs.lastRead.verse,
    nonce: 0,
  });

  const [topicViewRequest, setTopicViewRequest] = useState<AppContextValue['topicViewRequest']>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchModalTab, setSearchModalTab] = useState<'topic' | 'matches'>('topic');
  const [searchInitialQuery, setSearchInitialQuery] = useState('');
  const [devotionalOpen, setDevotionalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [activeVerseBanner, setActiveVerseBanner] = useState<VerseNotificationPayload | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3000);
  }, []);

  const dismissVerseBanner = useCallback(() => {
    if (bannerTimerRef.current) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    setActiveVerseBanner(null);
  }, []);

  // Sync theme attributes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    if (prefs.theme === 'vigil') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      const colorMap: Record<UserPreferences['theme'], string> = {
        dawn: '#F6F7F9',
        ember: '#F5ECDA',
        paper: '#EFECE6',
        vigil: '#090A0E',
      };
      metaThemeColor.setAttribute('content', colorMap[prefs.theme]);
    }
  }, [prefs.theme]);

  const refreshDownloadedCounts = useCallback(async () => {
    const [kjvKeys, bbeKeys, tglKeys] = await Promise.all([
      getDownloadedBookKeys('kjv'),
      getDownloadedBookKeys('bbe'),
      getDownloadedBookKeys('tgl'),
    ]);
    setDownloadedKjvCount(kjvKeys.length);
    setDownloadedBbeCount(bbeKeys.length);
    setDownloadedTglCount(tglKeys.length);
  }, []);

  const refreshLibrary = useCallback(async () => {
    const [bm, hl, nt, cols, hist, pr, tps] = await Promise.all([
      getAllBookmarks(),
      getAllHighlights(),
      getAllNotes(),
      getAllCollections(),
      getReadingHistory(),
      getAllPrayers(),
      getAllCustomTopics(),
    ]);
    setBookmarks(bm);
    setHighlights(hl);
    setNotes(nt);
    setCollections(cols);
    setHistory(hist);
    setPrayers(pr);
    setCustomTopics(tps);
  }, []);

  useEffect(() => {
    void refreshLibrary();
    void refreshDownloadedCounts();
    void testFirestoreConnection();
  }, [refreshLibrary, refreshDownloadedCounts]);

  const updatePrefs = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPrefs((prev) => {
        const next: UserPreferences = {
          ...prev,
          ...patch,
          lastRead: patch.lastRead ? { ...prev.lastRead, ...patch.lastRead } : prev.lastRead,
        };
        savePreferences(next);
        return next;
      });

      if (auth.currentUser && !userProfile?.banned) {
        const cloudPatch: Partial<UserProfileRecord> = {};
        if (patch.guestName !== undefined) cloudPatch.displayName = patch.guestName;
        if (patch.avatarDataUrl !== undefined) cloudPatch.avatarDataUrl = patch.avatarDataUrl;
        if (patch.translation !== undefined) cloudPatch.preferredTranslation = patch.translation;
        if (patch.theme !== undefined) cloudPatch.preferredTheme = patch.theme;
        if (patch.language !== undefined) cloudPatch.language = patch.language;
        if (patch.dailyGoalChapters !== undefined)
          cloudPatch.dailyGoalChapters = patch.dailyGoalChapters;
        if (patch.streakDays !== undefined) cloudPatch.streakDays = patch.streakDays;
        if (patch.totalChaptersCompleted !== undefined)
          cloudPatch.totalChaptersCompleted = patch.totalChaptersCompleted;
        if (patch.dailyVerseNotification !== undefined)
          cloudPatch.dailyVerseNotification = patch.dailyVerseNotification;
        if (patch.dailyReminderTime !== undefined)
          cloudPatch.dailyReminderTime = patch.dailyReminderTime;

        if (Object.keys(cloudPatch).length > 0) {
          setUserProfile((prev) => (prev ? { ...prev, ...cloudPatch } : prev));
          void updateUserProfileDoc(auth.currentUser.uid, cloudPatch).catch((err) => {
            console.warn('Cloud preference sync deferred:', err);
          });
        }
      }
    },
    [userProfile?.banned]
  );

  // Sync Firebase Auth state + permanent Firestore profile & library hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthReady(true);

      if (!user) {
        setUserProfile(null);
        return;
      }

      try {
        const overrides = pendingSignupMetaRef.current || undefined;
        pendingSignupMetaRef.current = null;
        const profile = await ensureUserProfileDoc(user, prefsRef.current, overrides);
        setUserProfile(profile);

        // Apply permanent cloud profile & avatar onto local state
        setPrefs((prev) => {
          const next: UserPreferences = {
            ...prev,
            guestName: profile.displayName || prev.guestName,
            avatarDataUrl: profile.avatarDataUrl || prev.avatarDataUrl || '',
            translation: profile.preferredTranslation || prev.translation,
            theme: profile.preferredTheme || prev.theme,
            language: profile.language || prev.language,
            dailyGoalChapters: profile.dailyGoalChapters ?? prev.dailyGoalChapters,
            streakDays: Math.max(prev.streakDays, profile.streakDays ?? prev.streakDays),
            totalChaptersCompleted: Math.max(
              prev.totalChaptersCompleted,
              profile.totalChaptersCompleted ?? prev.totalChaptersCompleted
            ),
            dailyVerseNotification:
              profile.dailyVerseNotification ?? prev.dailyVerseNotification,
            dailyReminderTime: profile.dailyReminderTime || prev.dailyReminderTime,
          };
          savePreferences(next);
          return next;
        });

        // Merge cloud study library into local IndexedDB so data persists across logins
        const [cloud, localBm, localHl, localNt, localPr, localTp] = await Promise.all([
          fetchCloudLibrary(user.uid),
          getAllBookmarks(),
          getAllHighlights(),
          getAllNotes(),
          getAllPrayers(),
          getAllCustomTopics(),
        ]);

        const cloudBmIds = new Set(cloud.bookmarks.map((b) => b.id));
        const cloudHlIds = new Set(cloud.highlights.map((h) => h.id));
        const cloudNtIds = new Set(cloud.notes.map((n) => n.id));
        const cloudPrIds = new Set(cloud.prayers.map((p) => p.id));
        const cloudTpIds = new Set(cloud.topics.map((t) => t.id));

        await Promise.all([
          ...cloud.bookmarks.map((b) => saveBookmark(b)),
          ...cloud.highlights.map((h) => saveHighlight(h)),
          ...cloud.notes.map((n) => saveNote(n)),
          ...cloud.prayers.map((p) => savePrayer(p)),
          ...cloud.topics.map((t) => saveCustomTopic(t)),
        ]);

        // Also upload any offline-created items not yet in Firestore
        await Promise.all([
          ...localBm.filter((b) => !cloudBmIds.has(b.id)).map((b) => pushBookmarkToCloud(user.uid, b)),
          ...localHl.filter((h) => !cloudHlIds.has(h.id)).map((h) => pushHighlightToCloud(user.uid, h)),
          ...localNt.filter((n) => !cloudNtIds.has(n.id)).map((n) => pushNoteToCloud(user.uid, n)),
          ...localPr.filter((p) => !cloudPrIds.has(p.id)).map((p) => pushPrayerToCloud(user.uid, p)),
          ...localTp.filter((t) => !cloudTpIds.has(t.id)).map((t) => pushTopicToCloud(user.uid, t)),
        ]);

        await refreshLibrary();
      } catch (err) {
        console.warn('Cloud hydration warning:', err);
      }
    });

    return () => unsub();
  }, [refreshLibrary]);

  // Real-time listener on the signed-in user's own doc so Blue Badge / Ban changes apply immediately
  useEffect(() => {
    const uid = authUser?.uid;
    if (!uid) return;
    const unsub = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        setUserProfile((prev) => ({
          ...(prev || { uid, displayName: String(d.displayName || 'Friend') }),
          uid,
          email: typeof d.email === 'string' ? d.email : prev?.email,
          authProvider:
            d.authProvider === 'google' || d.authProvider === 'password'
              ? d.authProvider
              : prev?.authProvider,
          emailVerified:
            typeof d.emailVerified === 'boolean' ? d.emailVerified : prev?.emailVerified,
          hasBlueBadge: Boolean(d.hasBlueBadge),
          banned: Boolean(d.banned),
          displayName: typeof d.displayName === 'string' ? d.displayName : prev?.displayName || 'Friend',
          avatarDataUrl:
            typeof d.avatarDataUrl === 'string' ? d.avatarDataUrl : prev?.avatarDataUrl,
        }));
      },
      (err) => {
        console.warn('Profile snapshot listener note:', err);
      }
    );
    return () => unsub();
  }, [authUser?.uid]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  }, []);

  const registerWithEmail = useCallback(
    async (input: {
      email: string;
      password: string;
      displayName: string;
      avatarDataUrl?: string;
    }) => {
      pendingSignupMetaRef.current = {
        displayName: input.displayName,
        avatarDataUrl: input.avatarDataUrl,
      };
      try {
        const cred = await createUserWithEmailAndPassword(auth, input.email, input.password);
        await updateProfile(cred.user, {
          displayName: input.displayName,
        }).catch(() => undefined);
      } catch (err) {
        pendingSignupMetaRef.current = null;
        throw new Error(formatAuthError(err));
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  }, []);

  const signOutAccount = useCallback(async () => {
    await signOut(auth);
    setUserProfile(null);
    setAdminPanelOpen(false);
    updatePrefs({
      guestName: 'Friend',
      avatarDataUrl: '',
    });
    showToast('Signed out');
  }, [showToast, updatePrefs]);

  const uploadProfileAvatar = useCallback(
    async (file: File) => {
      const dataUrl = await compressAvatarFile(file);
      updatePrefs({ avatarDataUrl: dataUrl });
      if (auth.currentUser) {
        await updateUserProfileDoc(auth.currentUser.uid, { avatarDataUrl: dataUrl });
        showToast('Profile photo saved permanently');
      } else {
        showToast('Profile photo saved on this device');
      }
    },
    [showToast, updatePrefs]
  );

  // Random Daily Bible Verse Notification trigger
  const sendRandomVerseNotification = useCallback(
    async (askPermission = true) => {
      const current = prefsRef.current;
      const choice = current.randomDailyVerse
        ? pickRandomDailyVerse(current.lastRandomVerseRef)
        : getVerseOfTheDay(getTodayDateKey());

      const { payload } = await dispatchVerseNotification(choice, current.translation, {
        askPermission,
      });

      setActiveVerseBanner(payload);
      if (bannerTimerRef.current) {
        window.clearTimeout(bannerTimerRef.current);
      }
      bannerTimerRef.current = window.setTimeout(() => {
        setActiveVerseBanner((curr) => (curr?.id === payload.id ? null : curr));
      }, 9500);

      updatePrefs({
        lastRandomVerseNotifiedDate: getTodayDateKey(),
        lastRandomVerseRef: choice.reference,
      });
    },
    [updatePrefs]
  );

  // Automatic scheduled daily check for Random Bible Verse Notification
  useEffect(() => {
    if (!prefs.dailyVerseNotification) return;

    const checkSchedule = () => {
      const today = getTodayDateKey();
      const latest = prefsRef.current;
      if (!latest.dailyVerseNotification) return;
      if (latest.lastRandomVerseNotifiedDate === today) return;

      const [hhStr, mmStr] = (latest.dailyReminderTime || '07:00').split(':');
      const targetMins = Number(hhStr || 7) * 60 + Number(mmStr || 0);
      const now = new Date();
      const nowMins = now.getHours() * 60 + now.getMinutes();

      if (nowMins >= targetMins) {
        void sendRandomVerseNotification(false);
      }
    };

    const initialTimer = window.setTimeout(checkSchedule, 2400);
    const interval = window.setInterval(checkSchedule, 45000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [prefs.dailyVerseNotification, prefs.dailyReminderTime, sendRandomVerseNotification]);

  const openReader = useCallback(
    (abbrev: string, chapter: number, verse?: number) => {
      const normalized = abbrev.toLowerCase();
      setReaderTarget({ abbrev: normalized, chapter, verse, nonce: Date.now() });
      updatePrefs({ lastRead: { abbrev: normalized, chapter, verse } });
      setActiveTab('bible');
      setSearchModalOpen(false);
    },
    [updatePrefs]
  );

  const openTopicsTab = useCallback((topicIdOrTitle?: string, openAddForm = false) => {
    if (topicIdOrTitle || openAddForm) {
      setTopicViewRequest({ topicIdOrTitle, openAddForm, nonce: Date.now() });
    }
    setSearchModalOpen(false);
    setActiveTab('topics');
  }, []);

  const clearTopicViewRequest = useCallback(() => {
    setTopicViewRequest(null);
  }, []);

  const openTopicsModal = useCallback(
    (initialQuery = '') => {
      openTopicsTab(initialQuery || undefined, !initialQuery);
    },
    [openTopicsTab]
  );

  const toggleBookmarkVerse = useCallback(
    async (input: {
      abbrev: string;
      bookName: string;
      chapter: number;
      verse: number;
      translation: BibleTranslation;
      text: string;
      collectionId?: string;
    }) => {
      const id = `${input.abbrev}:${input.chapter}:${input.verse}`;
      const existing = bookmarks.find((b) => b.id === id);
      if (existing) {
        await removeBookmark(id);
        setBookmarks((prev) => prev.filter((b) => b.id !== id));
        if (auth.currentUser) {
          void deleteBookmarkFromCloud(auth.currentUser.uid, id).catch(() => undefined);
        }
        showToast('Removed bookmark');
        return false;
      }
      const item: BookmarkItem = {
        id,
        abbrev: input.abbrev,
        bookName: input.bookName,
        chapter: input.chapter,
        verse: input.verse,
        translation: input.translation,
        text: input.text,
        collectionId: input.collectionId || 'favorites',
        createdAt: Date.now(),
      };
      await saveBookmark(item);
      setBookmarks((prev) => [item, ...prev]);
      if (auth.currentUser) {
        void pushBookmarkToCloud(auth.currentUser.uid, item).catch(() => undefined);
      }
      showToast(`Bookmarked ${input.bookName} ${input.chapter}:${input.verse}`);
      return true;
    },
    [bookmarks, showToast]
  );

  const deleteBookmarkById = useCallback(
    async (id: string) => {
      await removeBookmark(id);
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
      if (auth.currentUser) {
        void deleteBookmarkFromCloud(auth.currentUser.uid, id).catch(() => undefined);
      }
      showToast('Bookmark deleted');
    },
    [showToast]
  );

  const setVerseHighlight = useCallback(
    async (input: {
      abbrev: string;
      bookName: string;
      chapter: number;
      verse: number;
      translation: BibleTranslation;
      text: string;
      color: HighlightColor | null;
    }) => {
      const id = `${input.abbrev}:${input.chapter}:${input.verse}`;
      if (!input.color) {
        await removeHighlight(id);
        setHighlights((prev) => prev.filter((h) => h.id !== id));
        if (auth.currentUser) {
          void deleteHighlightFromCloud(auth.currentUser.uid, id).catch(() => undefined);
        }
        showToast('Highlight removed');
        return;
      }
      const item: HighlightItem = {
        id,
        abbrev: input.abbrev,
        bookName: input.bookName,
        chapter: input.chapter,
        verse: input.verse,
        translation: input.translation,
        text: input.text,
        color: input.color,
        createdAt: Date.now(),
      };
      await saveHighlight(item);
      setHighlights((prev) => [item, ...prev.filter((h) => h.id !== id)]);
      if (auth.currentUser) {
        void pushHighlightToCloud(auth.currentUser.uid, item).catch(() => undefined);
      }
      showToast('Verse highlighted');
    },
    [showToast]
  );

  const upsertNote = useCallback(
    async (input: {
      id?: string;
      abbrev: string;
      bookName: string;
      chapter: number;
      verse: number;
      translation: BibleTranslation;
      verseText: string;
      title: string;
      body: string;
    }) => {
      const now = Date.now();
      const id = input.id || `note-${input.abbrev}-${input.chapter}-${input.verse}-${now}`;
      const existing = notes.find((n) => n.id === id);
      const item: NoteItem = {
        id,
        abbrev: input.abbrev,
        bookName: input.bookName,
        chapter: input.chapter,
        verse: input.verse,
        translation: input.translation,
        verseText: input.verseText,
        title: input.title.trim() || `${input.bookName} ${input.chapter}:${input.verse}`,
        body: input.body.trim(),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      await saveNote(item);
      setNotes((prev) => [item, ...prev.filter((n) => n.id !== id)]);
      if (auth.currentUser) {
        void pushNoteToCloud(auth.currentUser.uid, item).catch(() => undefined);
      }
      showToast(auth.currentUser ? 'Note synced to your account' : 'Note saved locally');
    },
    [notes, showToast]
  );

  const deleteNoteById = useCallback(
    async (id: string) => {
      await removeNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (auth.currentUser) {
        void deleteNoteFromCloud(auth.currentUser.uid, id).catch(() => undefined);
      }
      showToast('Note deleted');
    },
    [showToast]
  );

  const createCollection = useCallback(
    async (name: string, description: string) => {
      const item: CollectionItem = {
        id: `col-${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        createdAt: Date.now(),
      };
      await saveCollection(item);
      setCollections((prev) => [...prev, item]);
      showToast(`Collection "${item.name}" created`);
      return item;
    },
    [showToast]
  );

  const deleteCollectionById = useCallback(
    async (id: string) => {
      await removeCollection(id);
      setCollections((prev) => prev.filter((c) => c.id !== id));
      showToast('Collection deleted');
    },
    [showToast]
  );

  const upsertPrayer = useCallback(
    async (input: Partial<PrayerItem> & { title: string; body: string }) => {
      const now = Date.now();
      const id = input.id || `prayer-${now}`;
      const existing = prayers.find((p) => p.id === id);
      const item: PrayerItem = {
        id,
        title: input.title.trim(),
        body: input.body.trim(),
        category: input.category || existing?.category || 'personal',
        answered: input.answered ?? existing?.answered ?? false,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };
      await savePrayer(item);
      setPrayers((prev) => [item, ...prev.filter((p) => p.id !== id)]);
      if (auth.currentUser) {
        void pushPrayerToCloud(auth.currentUser.uid, item).catch(() => undefined);
      }
      showToast('Prayer saved');
    },
    [prayers, showToast]
  );

  const deletePrayerById = useCallback(
    async (id: string) => {
      await removePrayer(id);
      setPrayers((prev) => prev.filter((p) => p.id !== id));
      if (auth.currentUser) {
        void deletePrayerFromCloud(auth.currentUser.uid, id).catch(() => undefined);
      }
      showToast('Prayer removed');
    },
    [showToast]
  );

  const createCustomTopic = useCallback(
    async (input: { title: string; subtitle: string; initialPassage?: TopicPassage }) => {
      const now = Date.now();
      const item: CustomTopicItem = {
        id: `topic-${now}`,
        title: input.title.trim(),
        subtitle: input.subtitle.trim() || 'Personal Bible topic',
        passages: input.initialPassage ? [input.initialPassage] : [],
        createdAt: now,
        updatedAt: now,
      };
      await saveCustomTopic(item);
      setCustomTopics((prev) => [item, ...prev]);
      if (auth.currentUser) {
        void pushTopicToCloud(auth.currentUser.uid, item).catch(() => undefined);
      }
      showToast(`Topic "${item.title}" added`);
      return item;
    },
    [showToast]
  );

  const addPassageToCustomTopic = useCallback(
    async (topicId: string, passage: TopicPassage) => {
      const existing = customTopics.find((t) => t.id === topicId);
      if (!existing) return;
      const alreadyHas = existing.passages.some(
        (p) =>
          p.abbrev === passage.abbrev && p.chapter === passage.chapter && p.verse === passage.verse
      );
      if (alreadyHas) {
        showToast(`Already in "${existing.title}"`);
        return;
      }
      const updated: CustomTopicItem = {
        ...existing,
        passages: [...existing.passages, passage],
        updatedAt: Date.now(),
      };
      await saveCustomTopic(updated);
      setCustomTopics((prev) => [updated, ...prev.filter((t) => t.id !== topicId)]);
      if (auth.currentUser) {
        void pushTopicToCloud(auth.currentUser.uid, updated).catch(() => undefined);
      }
      showToast(`Added ${passage.ref} to "${existing.title}"`);
    },
    [customTopics, showToast]
  );

  const removePassageFromCustomTopic = useCallback(
    async (topicId: string, refStr: string) => {
      const existing = customTopics.find((t) => t.id === topicId);
      if (!existing) return;
      const updated: CustomTopicItem = {
        ...existing,
        passages: existing.passages.filter((p) => p.ref !== refStr),
        updatedAt: Date.now(),
      };
      await saveCustomTopic(updated);
      setCustomTopics((prev) => prev.map((t) => (t.id === topicId ? updated : t)));
      if (auth.currentUser) {
        void pushTopicToCloud(auth.currentUser.uid, updated).catch(() => undefined);
      }
      showToast('Removed passage from topic');
    },
    [customTopics, showToast]
  );

  const deleteCustomTopicById = useCallback(
    async (id: string) => {
      await removeCustomTopic(id);
      setCustomTopics((prev) => prev.filter((t) => t.id !== id));
      if (auth.currentUser) {
        void deleteTopicFromCloud(auth.currentUser.uid, id).catch(() => undefined);
      }
      showToast('Topic deleted');
    },
    [showToast]
  );

  const markChapterRead = useCallback(
    async (abbrev: string, chapter: number, translation: BibleTranslation) => {
      const bookMeta = BOOK_BY_ABBREV[abbrev.toLowerCase()];
      const bookName = bookMeta?.name || abbrev.toUpperCase();
      const chapterKey = `${abbrev.toLowerCase()}:${chapter}`;
      const historyItem: ReadingHistoryItem = {
        id: chapterKey,
        abbrev: abbrev.toLowerCase(),
        bookName,
        chapter,
        translation,
        visitedAt: Date.now(),
      };
      await recordReadingHistory(historyItem);
      setHistory((prev) => [historyItem, ...prev.filter((h) => h.id !== chapterKey)].slice(0, 30));

      const today = getTodayDateKey();
      let cloudStats: { streakDays: number; totalChaptersCompleted: number } | null = null;
      setPrefs((prev) => {
        const isAlreadyCounted = prev.chaptersReadToday.includes(chapterKey);
        const nextChaptersToday = isAlreadyCounted
          ? prev.chaptersReadToday
          : [...prev.chaptersReadToday, chapterKey];
        const totalCompleted = isAlreadyCounted
          ? prev.totalChaptersCompleted
          : prev.totalChaptersCompleted + 1;
        cloudStats = {
          streakDays: prev.streakDays,
          totalChaptersCompleted: totalCompleted,
        };
        const next: UserPreferences = {
          ...prev,
          lastActiveDate: today,
          chaptersReadToday: nextChaptersToday,
          totalChaptersCompleted: totalCompleted,
          lastRead: { abbrev: abbrev.toLowerCase(), chapter },
        };
        savePreferences(next);
        return next;
      });

      if (auth.currentUser && cloudStats) {
        void updateUserProfileDoc(auth.currentUser.uid, cloudStats).catch(() => undefined);
      }

      void refreshDownloadedCounts();
    },
    [refreshDownloadedCounts]
  );

  const toggleFavoriteChapter = useCallback(
    (abbrev: string, chapter: number) => {
      const key = `${abbrev.toLowerCase()}:${chapter}`;
      const exists = prefs.favoriteChapters.includes(key);
      const next = exists
        ? prefs.favoriteChapters.filter((k) => k !== key)
        : [key, ...prefs.favoriteChapters];
      updatePrefs({ favoriteChapters: next });
      showToast(exists ? 'Removed chapter from favorites' : 'Saved chapter to favorites');
    },
    [prefs.favoriteChapters, updatePrefs, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        prefs,
        updatePrefs,
        isOnline,
        authUser,
        authReady,
        userProfile,
        isAdmin,
        isBannedAccount,
        adminPanelOpen,
        setAdminPanelOpen,
        authModalOpen,
        setAuthModalOpen,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        signOutAccount,
        uploadProfileAvatar,
        activeVerseBanner,
        dismissVerseBanner,
        sendRandomVerseNotification,
        bookmarks,
        highlights,
        notes,
        collections,
        history,
        prayers,
        customTopics,
        downloadedKjvCount,
        downloadedBbeCount,
        downloadedTglCount,
        refreshDownloadedCounts,
        readerTarget,
        openReader,
        topicViewRequest,
        openTopicsTab,
        clearTopicViewRequest,
        searchModalOpen,
        setSearchModalOpen,
        searchModalTab,
        setSearchModalTab,
        openTopicsModal,
        searchInitialQuery,
        setSearchInitialQuery,
        devotionalOpen,
        setDevotionalOpen,
        toggleBookmarkVerse,
        deleteBookmarkById,
        setVerseHighlight,
        upsertNote,
        deleteNoteById,
        createCollection,
        deleteCollectionById,
        upsertPrayer,
        deletePrayerById,
        createCustomTopic,
        addPassageToCustomTopic,
        removePassageFromCustomTopic,
        deleteCustomTopicById,
        markChapterRead,
        toggleFavoriteChapter,
        refreshLibrary,
        showToast,
        toast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
