export type AppTab = 'home' | 'bible' | 'topics' | 'bookmarks' | 'profile';

export type AppearanceTheme = 'dawn' | 'ember' | 'paper' | 'vigil';

export type BibleTranslation = 'kjv' | 'bbe' | 'tgl';

export type HighlightColor = 'gold' | 'sage' | 'sky' | 'rose';

export interface BibleBookContent {
  abbrev: string;
  name: string;
  chapters: string[][];
}

export interface StoredBibleBook extends BibleBookContent {
  key: string; // `${translation}:${abbrev}`
  translation: BibleTranslation;
  downloadedAt: number;
}

export interface VerseReference {
  abbrev: string;
  bookName: string;
  chapter: number;
  verse: number;
  translation: BibleTranslation;
  text: string;
}

export interface BookmarkItem {
  id: string;
  abbrev: string;
  bookName: string;
  chapter: number;
  verse: number;
  translation: BibleTranslation;
  text: string;
  collectionId: string;
  createdAt: number;
}

export interface HighlightItem {
  id: string; // `${abbrev}:${chapter}:${verse}`
  abbrev: string;
  bookName: string;
  chapter: number;
  verse: number;
  translation: BibleTranslation;
  text: string;
  color: HighlightColor;
  createdAt: number;
}

export interface NoteItem {
  id: string;
  abbrev: string;
  bookName: string;
  chapter: number;
  verse: number;
  translation: BibleTranslation;
  verseText: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
}

export interface CollectionItem {
  id: string;
  name: string;
  description: string;
  createdAt: number;
}

export interface ReadingHistoryItem {
  id: string; // `${abbrev}:${chapter}`
  abbrev: string;
  bookName: string;
  chapter: number;
  translation: BibleTranslation;
  visitedAt: number;
}

export interface PrayerItem {
  id: string;
  title: string;
  body: string;
  category: 'gratitude' | 'intercession' | 'guidance' | 'personal';
  answered: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface DevotionalEntry {
  dateKey: string;
  title: string;
  theme: string;
  reference: string;
  abbrev: string;
  chapter: number;
  verse: number;
  verseText: string;
  reflection: string;
  morningPrayer: string;
  eveningPrayer: string;
  reflectionPrompt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  passageReference?: string;
}

export type AssistantMode = 'study' | 'explain' | 'prayer' | 'guidance' | 'topic';

export interface UserPreferences {
  guestName: string;
  avatarDataUrl?: string;
  theme: AppearanceTheme;
  translation: BibleTranslation;
  fontSize: number;
  lineHeight: number;
  fontFamily: 'serif' | 'sans';
  readingMode: boolean;
  dailyVerseNotification: boolean;
  randomDailyVerse: boolean;
  dailyReminderTime: string;
  lastRandomVerseNotifiedDate?: string;
  lastRandomVerseRef?: string;
  language: string;
  autoCacheChapters: boolean;
  dailyGoalChapters: number;
  streakDays: number;
  lastActiveDate: string;
  chaptersReadToday: string[];
  totalChaptersCompleted: number;
  favoriteChapters: string[]; // `${abbrev}:${chapter}`
  lastRead: {
    abbrev: string;
    chapter: number;
    verse?: number;
  };
}

export interface UserProfileRecord {
  uid: string;
  email?: string;
  authProvider?: 'google' | 'password';
  emailVerified?: boolean;
  hasBlueBadge?: boolean;
  banned?: boolean;
  displayName: string;
  avatarDataUrl?: string;
  preferredTranslation?: BibleTranslation;
  preferredTheme?: AppearanceTheme;
  language?: string;
  dailyGoalChapters?: number;
  streakDays?: number;
  totalChaptersCompleted?: number;
  dailyVerseNotification?: boolean;
  dailyReminderTime?: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface VerseNotificationPayload {
  id: number;
  reference: string;
  abbrev: string;
  chapter: number;
  verse: number;
  translation: BibleTranslation;
  text: string;
  sentAt: string;
}

export interface SearchResultHit {
  abbrev: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface TopicPassage {
  ref: string;
  abbrev: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface CustomTopicItem {
  id: string;
  title: string;
  subtitle: string;
  passages: TopicPassage[];
  createdAt: number;
  updatedAt: number;
}

