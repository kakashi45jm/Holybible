import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Headphones,
  Heart,
  Highlighter,
  Maximize2,
  Minimize2,
  NotebookPen,
  Search,
  Share2,
  Square,
  Tag,
  Type,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BIBLE_BOOKS, BOOK_BY_ABBREV } from '../data/bibleMetadata';
import { VERSE_LINEN_IMAGE } from '../data/curatedContent';
import { BIBLE_TRANSLATIONS, TRANSLATION_BY_ID, getBookDisplayName } from '../data/translations';
import { loadBibleBook } from '../services/indexedDb';
import type {
  AppearanceTheme,
  BibleBookContent,
  HighlightColor,
} from '../types/holyWord';

interface CrossRefEntry {
  ref: string;
  book: string;
  chapter: number;
  verse: number;
  note: string;
  bookName: string;
  text: string;
}

const HIGHLIGHT_OPTIONS: Array<{ id: HighlightColor; label: string; swatch: string }> = [
  { id: 'gold', label: 'Gold', swatch: 'bg-amber-300' },
  { id: 'sage', label: 'Sage', swatch: 'bg-emerald-300' },
  { id: 'sky', label: 'Sky', swatch: 'bg-sky-300' },
  { id: 'rose', label: 'Rose', swatch: 'bg-rose-300' },
];

export const BibleReader: React.FC = () => {
  const {
    prefs,
    updatePrefs,
    isOnline,
    readerTarget,
    openReader,
    setSearchModalOpen,
    bookmarks,
    highlights,
    notes,
    collections,
    customTopics,
    toggleBookmarkVerse,
    setVerseHighlight,
    upsertNote,
    createCustomTopic,
    addPassageToCustomTopic,
    markChapterRead,
    toggleFavoriteChapter,
    showToast,
  } = useApp();

  const [abbrev, setAbbrev] = useState(readerTarget.abbrev || 'jo');
  const [chapter, setChapter] = useState(readerTarget.chapter || 1);
  const [bookContent, setBookContent] = useState<BibleBookContent | null>(null);
  const [dataSource, setDataSource] = useState<'offline-db' | 'network'>('network');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Modals & Popovers
  const [bookPickerOpen, setBookPickerOpen] = useState(false);
  const [pickerTestament, setPickerTestament] = useState<'OT' | 'NT'>('NT');
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerSelectedBook, setPickerSelectedBook] = useState<string | null>(null);
  const [displayMenuOpen, setDisplayMenuOpen] = useState(false);
  const [translationMenuOpen, setTranslationMenuOpen] = useState(false);

  // Active verse interaction
  const [selectedVerseNum, setSelectedVerseNum] = useState<number | null>(null);
  const [noteModalVerse, setNoteModalVerse] = useState<number | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [bookmarkColId, setBookmarkColId] = useState('favorites');

  // Study / Cross-Refs floating glass modal
  const [studyModalVerse, setStudyModalVerse] = useState<number | null>(null);
  const [studyTab, setStudyTab] = useState<'commentary' | 'crossrefs'>('commentary');
  const [studyExpanded, setStudyExpanded] = useState(false);
  const [crossRefs, setCrossRefs] = useState<CrossRefEntry[]>([]);
  const [crossRefsLoading, setCrossRefsLoading] = useState(false);
  const [aiCommentary, setAiCommentary] = useState<string | null>(null);
  const [aiCommentaryLoading, setAiCommentaryLoading] = useState(false);
  const [aiCommentaryError, setAiCommentaryError] = useState<string | null>(null);

  // Share Card preview modal
  const [shareVerseNum, setShareVerseNum] = useState<number | null>(null);

  // Add to Topic modal
  const [topicModalVerse, setTopicModalVerse] = useState<number | null>(null);
  const [quickTopicName, setQuickTopicName] = useState('');

  // Audio speech synthesis
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Touch swipe tracking
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Sync incoming readerTarget jumps
  useEffect(() => {
    setAbbrev(readerTarget.abbrev);
    setChapter(readerTarget.chapter);
    if (readerTarget.verse) {
      setSelectedVerseNum(readerTarget.verse);
    } else {
      setSelectedVerseNum(null);
    }
  }, [readerTarget]);

  const currentMeta = useMemo(() => BOOK_BY_ABBREV[abbrev] || BIBLE_BOOKS[42], [abbrev]);
  const bookIndex = currentMeta.index;

  // Load book JSON (from IndexedDB cache or network)
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);

    loadBibleBook(prefs.translation, abbrev, prefs.autoCacheChapters)
      .then(({ book, source }) => {
        if (!active) return;
        setBookContent(book);
        setDataSource(source);
        setLoading(false);
        void markChapterRead(abbrev, chapter, prefs.translation);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load this chapter offline. Connect to internet or download Bible books in Profile.'
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [abbrev, chapter, prefs.translation, prefs.autoCacheChapters, markChapterRead]);

  // Scroll highlighted target verse into view
  useEffect(() => {
    if (!loading && readerTarget.verse) {
      const el = document.getElementById(`verse-${readerTarget.verse}`);
      if (el) {
        window.setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
    }
  }, [loading, readerTarget.verse, readerTarget.nonce]);

  // Stop speech when leaving chapter or unmounting
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [abbrev, chapter]);

  const verses = useMemo(() => {
    if (!bookContent) return [];
    return bookContent.chapters[chapter - 1] || [];
  }, [bookContent, chapter]);

  const goToChapter = useCallback(
    (targetAbbrev: string, targetChapter: number) => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      setSelectedVerseNum(null);
      setAbbrev(targetAbbrev);
      setChapter(targetChapter);
      openReader(targetAbbrev, targetChapter);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [openReader]
  );

  const handlePrevChapter = useCallback(() => {
    if (chapter > 1) {
      goToChapter(abbrev, chapter - 1);
      return;
    }
    if (bookIndex > 0) {
      const prevBook = BIBLE_BOOKS[bookIndex - 1];
      goToChapter(prevBook.abbrev, prevBook.chapters);
    }
  }, [chapter, abbrev, bookIndex, goToChapter]);

  const handleNextChapter = useCallback(() => {
    if (chapter < currentMeta.chapters) {
      goToChapter(abbrev, chapter + 1);
      return;
    }
    if (bookIndex < BIBLE_BOOKS.length - 1) {
      const nextBook = BIBLE_BOOKS[bookIndex + 1];
      goToChapter(nextBook.abbrev, 1);
    }
  }, [chapter, currentMeta.chapters, abbrev, bookIndex, goToChapter]);

  // Keyboard chapter navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (bookPickerOpen || noteModalVerse !== null || studyModalVerse !== null) return;
      if (e.key === 'ArrowLeft') handlePrevChapter();
      if (e.key === 'ArrowRight') handleNextChapter();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrevChapter, handleNextChapter, bookPickerOpen, noteModalVerse, studyModalVerse]);

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Audio narration is not supported in this browser.');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    if (verses.length === 0) return;
    window.speechSynthesis.cancel();
    const displayBookName = getBookDisplayName(abbrev, prefs.translation);
    const utterance = new SpeechSynthesisUtterance(
      `${displayBookName} ${chapter}. ` + verses.join(' ')
    );
    utterance.lang = prefs.translation === 'tgl' ? 'fil-PH' : 'en-US';
    utterance.rate = 0.94;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const openStudyModal = async (verseNum: number) => {
    setStudyModalVerse(verseNum);
    setStudyTab('commentary');
    setCrossRefs([]);
    setAiCommentary(null);
    setAiCommentaryError(null);

    const verseText = verses[verseNum - 1] || '';
    const refStr = `${currentMeta.name} ${chapter}:${verseNum}`;

    if (isOnline) {
      setCrossRefsLoading(true);
      fetch(`/api/bible/crossrefs?book=${abbrev}&chapter=${chapter}&verse=${verseNum}&translation=${prefs.translation}`)
        .then((r) => r.json())
        .then((d: { references?: CrossRefEntry[] }) => {
          setCrossRefs(d.references || []);
        })
        .catch(() => setCrossRefs([]))
        .finally(() => setCrossRefsLoading(false));

      setAiCommentaryLoading(true);
      fetch('/api/ai/explain-verse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: refStr,
          text: verseText,
          translation: prefs.translation,
        }),
      })
        .then(async (r) => {
          const data = (await r.json()) as { explanation?: string; error?: string };
          if (!r.ok) {
            throw new Error(data.error || 'Unable to load study note');
          }
          setAiCommentary(data.explanation || '');
        })
        .catch((err: unknown) => {
          setAiCommentaryError(err instanceof Error ? err.message : 'Unable to load study commentary.');
        })
        .finally(() => setAiCommentaryLoading(false));
    } else {
      setAiCommentaryError('You are currently offline. Connect to the internet for AI passage commentary.');
    }
  };

  const openNoteEditor = (verseNum: number) => {
    const existing = notes.find(
      (n) => n.abbrev === abbrev && n.chapter === chapter && n.verse === verseNum
    );
    setNoteTitle(existing?.title || `${currentMeta.name} ${chapter}:${verseNum}`);
    setNoteBody(existing?.body || '');
    setNoteModalVerse(verseNum);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (noteModalVerse === null || !noteBody.trim()) return;
    await upsertNote({
      id: notes.find((n) => n.abbrev === abbrev && n.chapter === chapter && n.verse === noteModalVerse)?.id,
      abbrev,
      bookName: currentMeta.name,
      chapter,
      verse: noteModalVerse,
      translation: prefs.translation,
      verseText: verses[noteModalVerse - 1] || '',
      title: noteTitle,
      body: noteBody,
    });
    setNoteModalVerse(null);
  };

  const handleCopyVerse = async (verseNum: number) => {
    const text = verses[verseNum - 1] || '';
    const formatted = `"${text}" — ${currentMeta.name} ${chapter}:${verseNum} (${prefs.translation.toUpperCase()})`;
    await navigator.clipboard.writeText(formatted);
    showToast('Verse copied');
  };

  const isFavoriteChapter = prefs.favoriteChapters.includes(`${abbrev}:${chapter}`);
  const isChapterDone = prefs.chaptersReadToday.includes(`${abbrev}:${chapter}`);

  const filteredBooks = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return BIBLE_BOOKS.filter((b) => {
      if (!q && b.testament !== pickerTestament) return false;
      if (q) {
        const tlName = getBookDisplayName(b.abbrev, 'tgl').toLowerCase();
        if (
          !b.name.toLowerCase().includes(q) &&
          !tlName.includes(q) &&
          !b.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [pickerTestament, pickerQuery]);

  const pickerBookMeta = pickerSelectedBook ? BOOK_BY_ABBREV[pickerSelectedBook] : null;

  return (
    <div
      className="pb-28 lg:pb-14"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || touchStartY.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        const dy = e.changedTouches[0].clientY - touchStartY.current;
        touchStartX.current = null;
        touchStartY.current = null;
        if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 1.8) {
          if (dx > 0) handlePrevChapter();
          else handleNextChapter();
        }
      }}
    >
      {/* Top Floating Liquid Glass Reader Bar */}
      {!prefs.readingMode ? (
        <div className="sticky top-2 z-30 flex items-center justify-between gap-2 py-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setPickerTestament(currentMeta.testament);
                setPickerSelectedBook(null);
                setBookPickerOpen(true);
              }}
              className="liquid-glass-strong min-h-[44px] px-3.5 rounded-full flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap truncate max-w-[190px] sm:max-w-none cursor-pointer"
            >
              <span className="truncate">{getBookDisplayName(abbrev, prefs.translation)} {chapter}</span>
              <ChevronDown className="w-3.5 h-3.5 hw-text-muted shrink-0" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setTranslationMenuOpen((v) => !v)}
                aria-label="Select Bible translation"
                className="liquid-glass-strong min-h-[44px] px-3 rounded-full flex items-center gap-1 text-xs font-semibold uppercase tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{TRANSLATION_BY_ID[prefs.translation].shortLabel}</span>
                <ChevronDown className="w-3 h-3 hw-text-muted" />
              </button>

              {translationMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setTranslationMenuOpen(false)}
                  />
                  <div className="liquid-glass-strong absolute left-0 top-12 z-50 w-64 rounded-2xl p-2 space-y-1 shadow-xl">
                    {BIBLE_TRANSLATIONS.map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => {
                          updatePrefs({ translation: tr.id });
                          setTranslationMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                          prefs.translation === tr.id ? 'hw-btn-primary' : 'hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{tr.name}</p>
                          <p className="text-[11px] opacity-75 truncate">{tr.subtitle}</p>
                        </div>
                        <span className="text-[11px] font-mono-num font-bold shrink-0">
                          {tr.shortLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handlePrevChapter}
              disabled={bookIndex === 0 && chapter === 1}
              aria-label="Previous chapter"
              className="liquid-glass-strong min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextChapter}
              disabled={bookIndex === BIBLE_BOOKS.length - 1 && chapter === currentMeta.chapters}
              aria-label="Next chapter"
              className="liquid-glass-strong min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleSpeech}
              aria-label={isSpeaking ? 'Stop audio narration' : 'Listen to chapter'}
              className={`liquid-glass-strong min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center cursor-pointer ${
                isSpeaking ? 'ring-2 ring-[var(--hw-gold)]' : ''
              }`}
            >
              {isSpeaking ? <Square className="w-3.5 h-3.5 fill-current" /> : <Headphones className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Search Scripture"
              className="hidden sm:flex liquid-glass-strong min-h-[44px] min-w-[44px] rounded-full items-center justify-center cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setDisplayMenuOpen((v) => !v)}
              aria-label="Reading display settings"
              className="liquid-glass-strong min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-sm font-semibold cursor-pointer"
            >
              <Type className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="sticky top-3 z-30 flex justify-between items-center pointer-events-none">
          <span className="pointer-events-auto liquid-glass-strong px-3.5 py-2 rounded-full text-xs font-medium hw-text-muted">
            {getBookDisplayName(abbrev, prefs.translation)} {chapter} · {prefs.translation.toUpperCase()}
          </span>
          <button
            type="button"
            onClick={() => updatePrefs({ readingMode: false })}
            className="pointer-events-auto liquid-glass-strong min-h-[40px] px-3.5 rounded-full flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Exit Reading Mode</span>
          </button>
        </div>
      )}

      {/* Display Settings Popover */}
      {displayMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setDisplayMenuOpen(false)}
        >
          <div
            className="liquid-glass-strong w-80 rounded-3xl p-5 fixed right-4 top-16 lg:right-8 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Reader Appearance</h3>
              <button
                type="button"
                onClick={() => setDisplayMenuOpen(false)}
                aria-label="Close appearance menu"
                className="p-1.5 rounded-full hw-surface-subtle cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Theme Swatches */}
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'dawn', label: 'Dawn', bg: '#FFFFFF' },
                  { id: 'ember', label: 'Ember', bg: '#F5E7C8' },
                  { id: 'paper', label: 'Paper', bg: '#E7E3DC' },
                  { id: 'vigil', label: 'Vigil', bg: '#111318' },
                ] as Array<{ id: AppearanceTheme; label: string; bg: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updatePrefs({ theme: t.id })}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition cursor-pointer ${
                    prefs.theme === t.id
                      ? 'border-[var(--hw-text)] hw-surface-subtle'
                      : 'border-transparent hover:bg-black/5'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full border border-black/15"
                    style={{ backgroundColor: t.bg }}
                  />
                  <span className="text-[11px] font-medium">{t.label}</span>
                </button>
              ))}
            </div>

            {/* Font Size */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs hw-text-muted">
                <span>Font Size</span>
                <span className="font-mono-num">{prefs.fontSize}px</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updatePrefs({ fontSize: Math.max(15, prefs.fontSize - 1) })}
                  className="flex-1 min-h-[40px] rounded-xl hw-surface-subtle text-sm font-semibold cursor-pointer"
                >
                  A−
                </button>
                <button
                  type="button"
                  onClick={() => updatePrefs({ fontSize: Math.min(28, prefs.fontSize + 1) })}
                  className="flex-1 min-h-[40px] rounded-xl hw-surface-subtle text-base font-semibold cursor-pointer"
                >
                  A+
                </button>
              </div>
            </div>

            {/* Font Family */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updatePrefs({ fontFamily: 'serif' })}
                className={`min-h-[40px] rounded-xl text-sm font-scripture font-medium cursor-pointer ${
                  prefs.fontFamily === 'serif' ? 'hw-btn-primary' : 'hw-surface-subtle'
                }`}
              >
                Serif
              </button>
              <button
                type="button"
                onClick={() => updatePrefs({ fontFamily: 'sans' })}
                className={`min-h-[40px] rounded-xl text-sm font-sans-ui font-medium cursor-pointer ${
                  prefs.fontFamily === 'sans' ? 'hw-btn-primary' : 'hw-surface-subtle'
                }`}
              >
                Sans
              </button>
            </div>

            {/* Toggles */}
            <div className="space-y-2 pt-2 border-t hw-border">
              <button
                type="button"
                onClick={() => {
                  updatePrefs({ readingMode: !prefs.readingMode });
                  setDisplayMenuOpen(false);
                }}
                className="w-full min-h-[42px] px-3 rounded-xl hw-surface-subtle flex items-center justify-between text-sm font-medium cursor-pointer"
              >
                <span>Distraction-Free Reading Mode</span>
                <span>{prefs.readingMode ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFavoriteChapter(abbrev, chapter)}
                className="w-full min-h-[42px] px-3 rounded-xl hw-surface-subtle flex items-center justify-between text-sm font-medium cursor-pointer"
              >
                <span>Favorite This Chapter</span>
                <Heart className={`w-4 h-4 ${isFavoriteChapter ? 'fill-current text-rose-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chapter Reading Canvas */}
      <article className="max-w-2xl mx-auto pt-6 sm:pt-8">
        <header className="mb-7 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs hw-text-muted">
            <span>{currentMeta.testament === 'OT' ? 'Old Testament' : 'New Testament'}</span>
            <span aria-hidden="true">·</span>
            <span>{currentMeta.category}</span>
            <span aria-hidden="true">·</span>
            <span>{TRANSLATION_BY_ID[prefs.translation].name}</span>
            {dataSource === 'offline-db' && (
              <>
                <span aria-hidden="true">·</span>
                <span>Saved Offline</span>
              </>
            )}
          </div>
          <h2 className="font-scripture text-3xl sm:text-4xl font-semibold tracking-tight">
            {getBookDisplayName(abbrev, prefs.translation)} {chapter}
          </h2>
        </header>

        {loading ? (
          <div className="space-y-4 py-6">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-5 rounded-lg hw-surface-subtle animate-pulse" />
            ))}
          </div>
        ) : loadError ? (
          <div className="liquid-glass rounded-3xl p-8 text-center space-y-3">
            <WifiOff className="w-6 h-6 mx-auto hw-text-muted" />
            <p className="font-semibold">Chapter unavailable offline</p>
            <p className="text-sm hw-text-muted">{loadError}</p>
          </div>
        ) : (
          <div
            className={prefs.fontFamily === 'serif' ? 'font-scripture' : 'font-sans-ui'}
            style={{
              fontSize: `${prefs.fontSize}px`,
              lineHeight: prefs.lineHeight,
            }}
          >
            {verses.map((text, idx) => {
              const verseNum = idx + 1;
              const verseKey = `${abbrev}:${chapter}:${verseNum}`;
              const hl = highlights.find((h) => h.id === verseKey);
              const isBm = bookmarks.some((b) => b.id === verseKey);
              const verseNote = notes.find(
                (n) => n.abbrev === abbrev && n.chapter === chapter && n.verse === verseNum
              );
              const isSelected = selectedVerseNum === verseNum;

              return (
                <div
                  key={verseNum}
                  id={`verse-${verseNum}`}
                  onClick={() => setSelectedVerseNum(isSelected ? null : verseNum)}
                  className={`group relative py-1.5 px-2 -mx-2 rounded-xl transition-colors cursor-pointer ${
                    hl ? `verse-hl-${hl.color}` : ''
                  } ${
                    isSelected
                      ? 'ring-1 ring-[var(--hw-gold)] bg-[var(--hw-surface-subtle)]'
                      : 'hover:bg-[var(--hw-surface-subtle)]'
                  }`}
                >
                  <sup className="font-mono-num text-[0.68em] font-semibold mr-2 hw-text-muted select-none">
                    {verseNum}
                  </sup>
                  <span>{text}</span>

                  {(isBm || verseNote) && (
                    <span className="inline-flex items-center gap-1 ml-2 align-baseline opacity-70">
                      {isBm && <Bookmark className="w-3.5 h-3.5 inline fill-current" />}
                      {verseNote && <NotebookPen className="w-3.5 h-3.5 inline" />}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Chapter Navigation */}
        {!loading && !loadError && (
          <footer className="mt-10 pt-6 border-t hw-border flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrevChapter}
              disabled={bookIndex === 0 && chapter === 1}
              className="min-h-[44px] px-4 rounded-2xl liquid-glass text-sm font-medium flex items-center gap-2 disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="text-xs hw-text-muted flex items-center gap-1.5">
              {isChapterDone && <Check className="w-3.5 h-3.5" style={{ color: 'var(--hw-gold)' }} />}
              <span>
                {currentMeta.name} {chapter} of {currentMeta.chapters}
              </span>
            </span>

            <button
              type="button"
              onClick={handleNextChapter}
              disabled={bookIndex === BIBLE_BOOKS.length - 1 && chapter === currentMeta.chapters}
              className="min-h-[44px] px-4 rounded-2xl hw-btn-primary text-sm font-medium flex items-center gap-2 disabled:opacity-35 cursor-pointer"
            >
              <span>Next Chapter</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </footer>
        )}
      </article>

      {/* Verse Action Sheet (when a verse is tapped) */}
      {selectedVerseNum !== null && verses[selectedVerseNum - 1] && (
        <div className="fixed bottom-24 lg:bottom-6 left-4 right-4 z-40 pointer-events-none">
          <div className="pointer-events-auto liquid-glass-strong max-w-xl mx-auto rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold hw-text-muted">
                  {currentMeta.name} {chapter}:{selectedVerseNum} · {prefs.translation.toUpperCase()}
                </p>
                <p className="text-xs hw-text-muted truncate max-w-[260px] sm:max-w-sm">
                  {verses[selectedVerseNum - 1]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVerseNum(null)}
                aria-label="Close verse actions"
                className="min-h-[38px] min-w-[38px] rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Highlight Color Row */}
            <div className="flex items-center justify-between gap-2 py-1">
              <div className="flex items-center gap-2">
                <Highlighter className="w-4 h-4 hw-text-muted mr-1" />
                {HIGHLIGHT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={`Highlight ${opt.label}`}
                    onClick={() =>
                      void setVerseHighlight({
                        abbrev,
                        bookName: currentMeta.name,
                        chapter,
                        verse: selectedVerseNum,
                        translation: prefs.translation,
                        text: verses[selectedVerseNum - 1],
                        color: opt.id,
                      })
                    }
                    className={`w-8 h-8 rounded-full ${opt.swatch} border border-black/15 cursor-pointer hover:scale-105 transition`}
                  />
                ))}
                {highlights.some((h) => h.id === `${abbrev}:${chapter}:${selectedVerseNum}`) && (
                  <button
                    type="button"
                    onClick={() =>
                      void setVerseHighlight({
                        abbrev,
                        bookName: currentMeta.name,
                        chapter,
                        verse: selectedVerseNum,
                        translation: prefs.translation,
                        text: verses[selectedVerseNum - 1],
                        color: null,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg text-xs hw-surface-subtle cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <select
                value={bookmarkColId}
                onChange={(e) => setBookmarkColId(e.target.value)}
                aria-label="Bookmark collection"
                className="text-xs rounded-xl px-2.5 py-1.5 hw-surface-subtle bg-transparent outline-none max-w-[130px]"
              >
                {collections.map((c) => (
                  <option key={c.id} value={c.id} className="text-stone-900">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  void toggleBookmarkVerse({
                    abbrev,
                    bookName: currentMeta.name,
                    chapter,
                    verse: selectedVerseNum,
                    translation: prefs.translation,
                    text: verses[selectedVerseNum - 1],
                    collectionId: bookmarkColId,
                  })
                }
                className="min-h-[44px] px-2 rounded-2xl hw-surface-subtle flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer"
              >
                <Bookmark
                  className={`w-4 h-4 ${
                    bookmarks.some((b) => b.id === `${abbrev}:${chapter}:${selectedVerseNum}`)
                      ? 'fill-current'
                      : ''
                  }`}
                />
                <span>Bookmark</span>
              </button>

              <button
                type="button"
                onClick={() => openNoteEditor(selectedVerseNum)}
                className="min-h-[44px] px-2 rounded-2xl hw-surface-subtle flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer"
              >
                <NotebookPen className="w-4 h-4" />
                <span>Note</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyVerse(selectedVerseNum)}
                className="min-h-[44px] px-2 rounded-2xl hw-surface-subtle flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </button>

              <button
                type="button"
                onClick={() => setShareVerseNum(selectedVerseNum)}
                className="min-h-[44px] px-2 rounded-2xl hw-surface-subtle flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>

              <button
                type="button"
                onClick={() => void openStudyModal(selectedVerseNum)}
                className="min-h-[44px] px-2 rounded-2xl hw-surface-subtle flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Study</span>
              </button>

              <button
                type="button"
                onClick={() => setTopicModalVerse(selectedVerseNum)}
                className="min-h-[44px] px-2 rounded-2xl hw-surface-subtle flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer"
              >
                <Tag className="w-4 h-4" />
                <span>Topic</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Book & Chapter Picker Modal */}
      {bookPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 sm:p-4"
          onClick={() => setBookPickerOpen(false)}
        >
          <div
            className="liquid-glass-strong w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 max-h-[85dvh] flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {pickerBookMeta ? getBookDisplayName(pickerBookMeta.abbrev, prefs.translation) : 'Select Book & Chapter'}
              </h3>
              <div className="flex items-center gap-2">
                {pickerBookMeta && (
                  <button
                    type="button"
                    onClick={() => setPickerSelectedBook(null)}
                    className="px-3 py-1.5 rounded-xl hw-surface-subtle text-xs font-semibold cursor-pointer"
                  >
                    All Books
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setBookPickerOpen(false)}
                  aria-label="Close book picker"
                  className="min-h-[40px] min-w-[40px] rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!pickerBookMeta ? (
              <>
                <div className="flex items-center gap-2 liquid-glass rounded-2xl px-3.5 min-h-[44px]">
                  <Search className="w-4 h-4 hw-text-muted" />
                  <input
                    type="text"
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    placeholder="Filter 66 books..."
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>

                {!pickerQuery.trim() && (
                  <div className="grid grid-cols-2 p-1 rounded-2xl hw-surface-subtle shrink-0">
                    <button
                      type="button"
                      onClick={() => setPickerTestament('OT')}
                      className={`min-h-[40px] rounded-xl text-sm font-semibold cursor-pointer ${
                        pickerTestament === 'OT' ? 'hw-btn-primary' : 'hw-text-muted'
                      }`}
                    >
                      Old Testament (39)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPickerTestament('NT')}
                      className={`min-h-[40px] rounded-xl text-sm font-semibold cursor-pointer ${
                        pickerTestament === 'NT' ? 'hw-btn-primary' : 'hw-text-muted'
                      }`}
                    >
                      New Testament (27)
                    </button>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 pr-1">
                  {filteredBooks.map((b) => (
                    <button
                      key={b.abbrev}
                      type="button"
                      onClick={() => setPickerSelectedBook(b.abbrev)}
                      className={`p-3 rounded-2xl text-left border transition cursor-pointer ${
                        b.abbrev === abbrev
                          ? 'hw-btn-primary border-transparent'
                          : 'hw-surface-subtle hw-border hover:opacity-85'
                      }`}
                    >
                      <p className="text-sm font-semibold truncate">{getBookDisplayName(b.abbrev, prefs.translation)}</p>
                      <p className="text-[11px] opacity-75 font-mono-num">{b.chapters} ch</p>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex-1 overflow-y-auto grid grid-cols-5 sm:grid-cols-6 gap-2 pr-1">
                {Array.from({ length: pickerBookMeta.chapters }, (_, i) => i + 1).map((chNum) => (
                  <button
                    key={chNum}
                    type="button"
                    onClick={() => {
                      goToChapter(pickerBookMeta.abbrev, chNum);
                      setBookPickerOpen(false);
                    }}
                    className={`min-h-[46px] rounded-2xl font-mono-num text-sm font-semibold transition cursor-pointer ${
                      pickerBookMeta.abbrev === abbrev && chNum === chapter
                        ? 'hw-btn-primary'
                        : 'hw-surface-subtle hover:opacity-80'
                    }`}
                  >
                    {chNum}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Study & Cross-References Floating Liquid Glass Modal (inspired by reference screenshots) */}
      {studyModalVerse !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setStudyModalVerse(null)}
        >
          <div
            className={`liquid-glass-strong w-full rounded-3xl p-5 flex flex-col gap-4 transition-[max-width] duration-200 ${
              studyExpanded ? 'max-w-2xl h-[82dvh]' : 'max-w-md max-h-[72dvh]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b hw-border">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-base">
                  {currentMeta.name} {chapter}:{studyModalVerse}
                </span>
                <span className="text-xs hw-text-muted uppercase">{prefs.translation}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setStudyExpanded((v) => !v)}
                  aria-label="Toggle modal size"
                  className="min-h-[40px] min-w-[40px] rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
                >
                  {studyExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setStudyModalVerse(null)}
                  aria-label="Close study modal"
                  className="min-h-[40px] min-w-[40px] rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-2xl hw-surface-subtle shrink-0">
              <button
                type="button"
                onClick={() => setStudyTab('commentary')}
                className={`min-h-[38px] rounded-xl text-xs font-semibold tracking-wide uppercase cursor-pointer ${
                  studyTab === 'commentary' ? 'hw-btn-primary' : 'hw-text-muted'
                }`}
              >
                Commentary
              </button>
              <button
                type="button"
                onClick={() => setStudyTab('crossrefs')}
                className={`min-h-[38px] rounded-xl text-xs font-semibold tracking-wide uppercase cursor-pointer ${
                  studyTab === 'crossrefs' ? 'hw-btn-primary' : 'hw-text-muted'
                }`}
              >
                Cross-Refs
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {studyTab === 'commentary' ? (
                aiCommentaryLoading ? (
                  <div className="py-8 text-center text-sm hw-text-muted">
                    Preparing passage study note…
                  </div>
                ) : aiCommentaryError ? (
                  <div className="p-4 rounded-2xl hw-surface-subtle text-sm hw-text-muted space-y-2">
                    <p>{aiCommentaryError}</p>
                  </div>
                ) : (
                  <div className="space-y-3 text-sm leading-relaxed whitespace-pre-wrap">
                    <p className="text-xs uppercase tracking-wider hw-text-muted">
                      AI Passage Insight
                    </p>
                    <div className="font-scripture text-[15px] leading-relaxed">{aiCommentary}</div>
                  </div>
                )
              ) : crossRefsLoading ? (
                <div className="py-8 text-center text-sm hw-text-muted">Loading cross-references…</div>
              ) : crossRefs.length === 0 ? (
                <p className="text-sm hw-text-muted py-4 text-center">
                  {isOnline
                    ? 'No cross-references indexed for this specific verse yet.'
                    : 'Connect to the internet to load cross-references.'}
                </p>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs uppercase tracking-wider hw-text-muted font-mono-num">
                    {crossRefs.length} References
                  </p>
                  {crossRefs.map((cr) => (
                    <button
                      key={`${cr.book}:${cr.chapter}:${cr.verse}`}
                      type="button"
                      onClick={() => {
                        setStudyModalVerse(null);
                        goToChapter(cr.book, cr.chapter);
                      }}
                      className="w-full p-3 rounded-2xl hw-surface-subtle text-left hover:opacity-85 transition cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{cr.ref}</span>
                        <span className="hw-text-muted truncate max-w-[180px]">{cr.note}</span>
                      </div>
                      <p className="font-scripture text-sm line-clamp-2 hw-text-muted">{cr.text}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Personal Note Editor Modal */}
      {noteModalVerse !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setNoteModalVerse(null)}
        >
          <form
            onSubmit={(e) => void handleSaveNote(e)}
            className="liquid-glass-strong w-full max-w-md rounded-3xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                Personal Note · {currentMeta.name} {chapter}:{noteModalVerse}
              </h3>
              <button
                type="button"
                onClick={() => setNoteModalVerse(null)}
                aria-label="Close note editor"
                className="min-h-[40px] min-w-[40px] rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <blockquote className="p-3 rounded-2xl hw-surface-subtle font-scripture text-sm italic">
              “{verses[noteModalVerse - 1]}”
            </blockquote>

            <div className="space-y-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title..."
                className="w-full rounded-2xl px-4 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
              />
              <textarea
                required
                rows={4}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Write your reflection, prayer, or study observation..."
                className="w-full rounded-2xl px-4 py-3 text-sm hw-surface-subtle border hw-border outline-none resize-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNoteModalVerse(null)}
                className="flex-1 min-h-[44px] rounded-2xl hw-surface-subtle text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-2xl hw-btn-primary text-sm font-semibold cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Share Verse Card Modal */}
      {shareVerseNum !== null && verses[shareVerseNum - 1] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShareVerseNum(null)}
        >
          <div
            className="liquid-glass-strong w-full max-w-md rounded-3xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Share Scripture</h3>
              <button
                type="button"
                onClick={() => setShareVerseNum(null)}
                aria-label="Close share dialog"
                className="min-h-[40px] min-w-[40px] rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative overflow-hidden rounded-2xl aspect-[4/3] flex flex-col justify-between p-6 text-stone-900">
              <img
                src={VERSE_LINEN_IMAGE}
                alt="Textured ivory linen paper"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="relative z-10 flex items-center justify-between text-[11px] uppercase tracking-widest text-stone-600 font-semibold">
                <span>HOLY WORD</span>
                <span>{prefs.translation.toUpperCase()}</span>
              </div>
              <p className="relative z-10 font-scripture text-lg leading-relaxed text-stone-900 my-auto">
                “{verses[shareVerseNum - 1]}”
              </p>
              <p className="relative z-10 text-xs font-semibold text-stone-700">
                {currentMeta.name} {chapter}:{shareVerseNum}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  void handleCopyVerse(shareVerseNum);
                  setShareVerseNum(null);
                }}
                className="flex-1 min-h-[44px] rounded-2xl hw-surface-subtle text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>Copy Text</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  const text = `"${verses[shareVerseNum - 1]}" — ${currentMeta.name} ${chapter}:${shareVerseNum} (${prefs.translation.toUpperCase()}) · HOLY WORD`;
                  if (navigator.share) {
                    try {
                      await navigator.share({ title: `${currentMeta.name} ${chapter}:${shareVerseNum}`, text });
                      setShareVerseNum(null);
                      return;
                    } catch {
                      // fallback
                    }
                  }
                  await navigator.clipboard.writeText(text);
                  showToast('Verse copied to share');
                  setShareVerseNum(null);
                }}
                className="flex-1 min-h-[44px] rounded-2xl hw-btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Verse to Topic Modal */}
      {topicModalVerse !== null && verses[topicModalVerse - 1] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setTopicModalVerse(null)}
        >
          <div
            className="liquid-glass-strong w-full max-w-md rounded-3xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                Add {currentMeta.name} {chapter}:{topicModalVerse} to Topic
              </h3>
              <button
                type="button"
                onClick={() => setTopicModalVerse(null)}
                aria-label="Close topic selector"
                className="min-h-[40px] min-w-[40px] rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {customTopics.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                <p className="text-xs hw-text-muted">Your Topics</p>
                {customTopics.map((ct) => (
                  <button
                    key={ct.id}
                    type="button"
                    onClick={async () => {
                      await addPassageToCustomTopic(ct.id, {
                        ref: `${currentMeta.name} ${chapter}:${topicModalVerse}`,
                        abbrev,
                        chapter,
                        verse: topicModalVerse,
                        text: verses[topicModalVerse - 1],
                      });
                      setTopicModalVerse(null);
                    }}
                    className="w-full p-3 rounded-2xl hw-surface-subtle flex items-center justify-between text-left hover:opacity-85 cursor-pointer"
                  >
                    <span className="text-sm font-semibold">{ct.title}</span>
                    <span className="text-xs hw-text-muted font-mono-num">
                      {ct.passages.length} verses
                    </span>
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!quickTopicName.trim()) return;
                await createCustomTopic({
                  title: quickTopicName,
                  subtitle: 'Personal Bible topic',
                  initialPassage: {
                    ref: `${currentMeta.name} ${chapter}:${topicModalVerse}`,
                    abbrev,
                    chapter,
                    verse: topicModalVerse,
                    text: verses[topicModalVerse - 1],
                  },
                });
                setQuickTopicName('');
                setTopicModalVerse(null);
              }}
              className="space-y-2.5 pt-2 border-t hw-border"
            >
              <p className="text-xs font-medium hw-text-muted">Or create a new topic</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={quickTopicName}
                  onChange={(e) => setQuickTopicName(e.target.value)}
                  placeholder="New topic name..."
                  className="flex-1 rounded-2xl px-3.5 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-2xl hw-btn-primary text-xs font-semibold cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
