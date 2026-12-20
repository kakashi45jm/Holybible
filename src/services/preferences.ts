import type { UserPreferences } from '../types/holyWord';

const PREFS_KEY = 'holy-word-preferences-v1';

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  guestName: 'Friend',
  avatarDataUrl: '',
  theme: 'paper',
  translation: 'kjv',
  fontSize: 19,
  lineHeight: 1.75,
  fontFamily: 'serif',
  readingMode: false,
  dailyVerseNotification: true,
  randomDailyVerse: true,
  dailyReminderTime: '07:00',
  lastRandomVerseNotifiedDate: '',
  lastRandomVerseRef: '',
  language: 'English',
  autoCacheChapters: true,
  dailyGoalChapters: 3,
  streakDays: 1,
  lastActiveDate: getTodayDateKey(),
  chaptersReadToday: [],
  totalChaptersCompleted: 0,
  favoriteChapters: [],
  lastRead: {
    abbrev: 'jo',
    chapter: 1,
  },
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const today = getTodayDateKey();

    const merged: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      lastRead: {
        ...DEFAULT_PREFERENCES.lastRead,
        ...(parsed.lastRead || {}),
      },
      chaptersReadToday: Array.isArray(parsed.chaptersReadToday) ? parsed.chaptersReadToday : [],
      favoriteChapters: Array.isArray(parsed.favoriteChapters) ? parsed.favoriteChapters : [],
    };

    // Update streak & reset daily progress if a new day has started
    if (merged.lastActiveDate !== today) {
      const prevDate = new Date(merged.lastActiveDate + 'T00:00:00');
      const currDate = new Date(today + 'T00:00:00');
      const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1 && merged.chaptersReadToday.length > 0) {
        merged.streakDays = (merged.streakDays || 0) + 1;
      } else if (diffDays > 1) {
        merged.streakDays = 1;
      }
      merged.chaptersReadToday = [];
      merged.lastActiveDate = today;
      savePreferences(merged);
    }

    return merged;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
