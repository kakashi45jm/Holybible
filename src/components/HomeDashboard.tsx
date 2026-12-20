import React, { useMemo } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Flame,
  HeartHandshake,
  Plus,
  Search,
  Settings,
  Share2,
  Sun,
  Tag,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BOOK_BY_ABBREV } from '../data/bibleMetadata';
import {
  CURATED_TOPICS,
  FEATURED_VERSES,
  HERO_MORNING_IMAGE,
  getDevotionalForDate,
  getVerseOfTheDay,
} from '../data/curatedContent';
import { getTodayDateKey } from '../services/preferences';
import { BlueBadge } from './BlueBadge';
import { PWAInstallButton } from './PWAInstallButton';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const HomeDashboard: React.FC = () => {
  const {
    prefs,
    authUser,
    userProfile,
    setAuthModalOpen,
    isOnline,
    history,
    bookmarks,
    prayers,
    customTopics,
    openReader,
    openTopicsModal,
    setActiveTab,
    setSearchModalOpen,
    setDevotionalOpen,
    toggleBookmarkVerse,
    showToast,
  } = useApp();

  const avatarSrc = userProfile?.avatarDataUrl || prefs.avatarDataUrl || authUser?.photoURL || '';
  const displayName = userProfile?.displayName || prefs.guestName;

  const todayKey = useMemo(() => getTodayDateKey(), []);
  const votd = useMemo(() => getVerseOfTheDay(todayKey), [todayKey]);
  const devotional = useMemo(() => getDevotionalForDate(todayKey), [todayKey]);
  const votdText = votd[prefs.translation];

  const isVotdBookmarked = bookmarks.some(
    (b) => b.id === `${votd.abbrev}:${votd.chapter}:${votd.verse}`
  );

  const lastReadBook = BOOK_BY_ABBREV[prefs.lastRead.abbrev] || BOOK_BY_ABBREV['jo'];
  const progressRatio = Math.min(
    1,
    prefs.chaptersReadToday.length / Math.max(1, prefs.dailyGoalChapters)
  );
  const circumference = 2 * Math.PI * 22;
  const dashOffset = circumference * (1 - progressRatio);

  const handleShareVotd = async () => {
    const shareText = `"${votdText}" — ${votd.reference} (${prefs.translation.toUpperCase()}) · HOLY WORD`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Verse of the Day · HOLY WORD', text: shareText });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard.writeText(shareText);
    showToast('Verse copied to clipboard');
  };

  return (
    <div className="space-y-6 pb-28 lg:pb-12">
      {/* Greeting Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3.5">
          {avatarSrc && (
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Open profile"
              className="w-11 h-11 rounded-2xl overflow-hidden liquid-glass liquid-press shrink-0 cursor-pointer"
            >
              <img
                src={avatarSrc}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          )}
          <div>
            <p className="text-xs font-medium hw-text-muted tracking-wide">
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
              {!isOnline && ' · Offline Mode'}
            </p>
            <h2 className="font-scripture text-2xl sm:text-3xl font-semibold tracking-tight mt-0.5 text-balance flex items-center gap-2 flex-wrap">
              <span>
                {getTimeGreeting()}, {displayName}
              </span>
              {userProfile?.hasBlueBadge && <BlueBadge />}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="lg:hidden">
            <PWAInstallButton compact />
          </div>
          {!authUser && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="min-h-[44px] px-3.5 rounded-2xl liquid-glass liquid-press text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Sign In
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            aria-label="Search Scripture"
            className="min-h-[44px] px-4 rounded-2xl liquid-glass liquid-press flex items-center gap-2 text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </header>

      {!isOnline && (
        <div className="liquid-glass rounded-2xl px-4 py-3 flex items-center gap-3 text-sm">
          <WifiOff className="w-4 h-4 shrink-0 hw-text-muted" />
          <p className="hw-text-muted">
            Offline mode active. Downloaded Bible chapters, bookmarks, notes, and today’s devotional remain available.
          </p>
        </div>
      )}

      {/* Primary Hero: Verse of the Day */}
      <section className="relative overflow-hidden rounded-3xl shadow-lg min-h-[260px] flex flex-col justify-end">
        <img
          src={HERO_MORNING_IMAGE}
          alt="Sunlight inside a tranquil sanctuary"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/25" />

        <div className="relative z-10 p-6 sm:p-8 text-white space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs text-white/80">
            <span className="font-medium tracking-wide">Verse of the Day · {votd.reference}</span>
            <span className="font-mono-num">{prefs.translation.toUpperCase()}</span>
          </div>

          <blockquote className="font-scripture text-xl sm:text-2xl leading-relaxed max-w-3xl text-balance">
            “{votdText}”
          </blockquote>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => openReader(votd.abbrev, votd.chapter, votd.verse)}
              className="min-h-[44px] px-4 rounded-2xl bg-white text-stone-900 text-sm font-semibold flex items-center gap-2 hover:bg-white/90 transition cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Read Chapter</span>
            </button>

            <button
              type="button"
              onClick={() =>
                void toggleBookmarkVerse({
                  abbrev: votd.abbrev,
                  bookName: BOOK_BY_ABBREV[votd.abbrev]?.name || 'Psalms',
                  chapter: votd.chapter,
                  verse: votd.verse,
                  translation: prefs.translation,
                  text: votdText,
                })
              }
              className="min-h-[44px] px-3.5 rounded-2xl bg-black/35 border border-white/25 text-white text-sm font-medium flex items-center gap-2 hover:bg-black/50 transition cursor-pointer whitespace-nowrap"
            >
              {isVotdBookmarked ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              <span>{isVotdBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleShareVotd()}
              aria-label="Share verse of the day"
              className="min-h-[44px] min-w-[44px] rounded-2xl bg-black/35 border border-white/25 text-white flex items-center justify-center hover:bg-black/50 transition cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('topics')}
              className="min-h-[44px] px-3.5 rounded-2xl bg-black/35 border border-white/25 text-white text-sm font-medium flex items-center gap-2 hover:bg-black/50 transition cursor-pointer whitespace-nowrap"
            >
              <Tag className="w-4 h-4" />
              <span>Bible Topics</span>
            </button>
          </div>
        </div>
      </section>

      {/* Progress, Streak & Continue Reading Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Daily Reading Progress */}
        <div className="liquid-glass rounded-3xl p-5 flex items-center gap-4">
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                className="opacity-15"
              />
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="var(--hw-gold)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="absolute font-mono-num text-xs font-semibold">
              {prefs.chaptersReadToday.length}/{prefs.dailyGoalChapters}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-xs hw-text-muted">Daily Reading Goal</p>
            <p className="text-base font-semibold mt-0.5 truncate">
              {prefs.chaptersReadToday.length >= prefs.dailyGoalChapters
                ? 'Goal Completed'
                : `${prefs.dailyGoalChapters - prefs.chaptersReadToday.length} chapters left today`}
            </p>
            <p className="text-xs hw-text-muted mt-0.5 font-mono-num">
              {prefs.totalChaptersCompleted} total read
            </p>
          </div>
        </div>

        {/* Reading Streak */}
        <div className="liquid-glass rounded-3xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl hw-surface-subtle flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" style={{ color: 'var(--hw-gold)' }} />
          </div>
          <div>
            <p className="text-xs hw-text-muted">Bible Reading Streak</p>
            <p className="text-2xl font-bold font-mono-num mt-0.5">
              {prefs.streakDays} {prefs.streakDays === 1 ? 'Day' : 'Days'}
            </p>
            <p className="text-xs hw-text-muted mt-0.5">Consistency in the Word</p>
          </div>
        </div>

        {/* Continue Reading */}
        <button
          type="button"
          onClick={() => openReader(lastReadBook.abbrev, prefs.lastRead.chapter, prefs.lastRead.verse)}
          className="liquid-glass rounded-3xl p-5 flex items-center justify-between gap-3 text-left hover:opacity-95 active:scale-[0.99] transition cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-xs hw-text-muted">Continue Reading</p>
            <p className="font-scripture text-xl font-semibold mt-0.5 truncate">
              {lastReadBook.name} {prefs.lastRead.chapter}
            </p>
            <p className="text-xs hw-text-muted mt-0.5">
              {lastReadBook.testament === 'OT' ? 'Old Testament' : 'New Testament'} · {prefs.translation.toUpperCase()}
            </p>
          </div>
          <span className="w-10 h-10 rounded-full hw-btn-primary flex items-center justify-center shrink-0">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </section>

      {/* Daily Devotional & Featured Scripture Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily Devotional Card */}
        <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs hw-text-muted">
              <span>Daily Devotional · {devotional.theme}</span>
              <span>{devotional.reference}</span>
            </div>
            <h3 className="font-scripture text-2xl font-semibold tracking-tight text-balance">
              {devotional.title}
            </h3>
            <p className="text-sm leading-relaxed hw-text-muted line-clamp-3">
              {devotional.reflection}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t hw-border">
            <span className="text-xs hw-text-muted">
              Includes Morning & Evening Prayer · {prayers.length} saved prayers
            </span>
            <button
              type="button"
              onClick={() => setDevotionalOpen(true)}
              className="min-h-[44px] px-4 rounded-2xl hw-btn-primary text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sun className="w-4 h-4" />
              <span>Open Devotional</span>
            </button>
          </div>
        </div>

        {/* Featured Verses */}
        <div className="lg:col-span-5 liquid-glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight">Featured Scriptures</h3>
            <button
              type="button"
              onClick={() => setActiveTab('bible')}
              className="text-xs font-medium hw-text-muted hover:text-[var(--hw-text)] cursor-pointer"
            >
              Open Bible
            </button>
          </div>

          <div className="divide-y hw-border">
            {FEATURED_VERSES.map((fv) => (
              <button
                key={fv.reference}
                type="button"
                onClick={() => openReader(fv.abbrev, fv.chapter, fv.verse)}
                className="w-full py-3 first:pt-0 last:pb-0 text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs hw-text-muted">
                  <span>{fv.label}</span>
                  <span className="font-medium group-hover:underline">{fv.reference}</span>
                </div>
                <p className="font-scripture text-sm leading-relaxed mt-1 line-clamp-2">
                  “{prefs.translation === 'tgl' ? fv.tgl : fv.text}”
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Read Chapters */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold tracking-tight">Recently Read Chapters</h3>
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className="text-xs font-medium hw-text-muted hover:text-[var(--hw-text)] cursor-pointer"
          >
            View Library
          </button>
        </div>

        {history.length === 0 ? (
          <div className="liquid-glass rounded-3xl p-5 flex items-center justify-between gap-4">
            <p className="text-sm hw-text-muted">
              Begin reading any book of the Bible and your recent chapters will appear here.
            </p>
            <button
              type="button"
              onClick={() => openReader('gn', 1)}
              className="min-h-[44px] px-4 rounded-2xl hw-btn-primary text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Genesis 1
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {history.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openReader(item.abbrev, item.chapter)}
                className="liquid-glass rounded-2xl p-4 text-left hover:opacity-90 transition cursor-pointer"
              >
                <p className="font-scripture text-base font-semibold truncate">
                  {item.bookName} {item.chapter}
                </p>
                <p className="text-xs hw-text-muted mt-1 font-mono-num">
                  {item.translation.toUpperCase()} · {new Date(item.visitedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bible Topics */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold tracking-tight">Explore by Topic</h3>
          <button
            type="button"
            onClick={() => openTopicsModal()}
            className="text-xs font-semibold flex items-center gap-1 hw-text-muted hover:text-[var(--hw-text)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Topic</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[...customTopics, ...CURATED_TOPICS].slice(0, 6).map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => openTopicsModal(topic.title)}
              className="liquid-glass rounded-2xl p-3.5 text-left hover:opacity-90 transition cursor-pointer flex flex-col justify-between min-h-[76px]"
            >
              <div className="flex items-center justify-between gap-1">
                <Tag className="w-3.5 h-3.5 hw-text-muted shrink-0" />
                <span className="text-[11px] font-mono-num hw-text-muted">
                  {topic.passages.length}
                </span>
              </div>
              <p className="text-sm font-semibold truncate mt-2">{topic.title}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Access */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold tracking-tight">Quick Access</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('bible')}
            className="liquid-glass rounded-2xl p-4 flex items-center gap-3 text-left hover:opacity-90 transition cursor-pointer min-h-[60px]"
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Bible</p>
              <p className="text-xs hw-text-muted">All 66 books</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('topics')}
            className="liquid-glass rounded-2xl p-4 flex items-center gap-3 text-left hover:opacity-90 transition cursor-pointer min-h-[60px]"
          >
            <Tag className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Topics</p>
              <p className="text-xs hw-text-muted">
                {CURATED_TOPICS.length + customTopics.length} themes
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className="liquid-glass rounded-2xl p-4 flex items-center gap-3 text-left hover:opacity-90 transition cursor-pointer min-h-[60px]"
          >
            <Bookmark className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Library</p>
              <p className="text-xs hw-text-muted">{bookmarks.length} saved</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="liquid-glass rounded-2xl p-4 flex items-center gap-3 text-left hover:opacity-90 transition cursor-pointer min-h-[60px]"
          >
            <Settings className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Settings</p>
              <p className="text-xs hw-text-muted">Themes & Offline</p>
            </div>
          </button>
        </div>
      </section>

      {/* Quiet Devotional & Prayer Footer Shortcut on Mobile */}
      <section className="lg:hidden">
        <button
          type="button"
          onClick={() => setDevotionalOpen(true)}
          className="w-full liquid-glass rounded-2xl p-4 flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <HeartHandshake className="w-5 h-5 shrink-0" />
            <div className="text-left">
              <p className="text-sm font-semibold">Prayer Journal & Devotions</p>
              <p className="text-xs hw-text-muted">Morning prayer, evening prayer, personal list</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 hw-text-muted" />
        </button>
      </section>
    </div>
  );
};
