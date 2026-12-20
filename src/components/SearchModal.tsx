import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Plus,
  Search,
  Tag,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BIBLE_BOOKS, BOOK_BY_ABBREV } from '../data/bibleMetadata';
import { CURATED_TOPICS } from '../data/curatedContent';
import { BIBLE_TRANSLATIONS, TRANSLATION_BY_ID } from '../data/translations';
import { loadBibleBook, searchOfflineCachedBooks } from '../services/indexedDb';
import type { SearchResultHit, TopicPassage } from '../types/holyWord';

export const SearchModal: React.FC = () => {
  const {
    searchModalOpen,
    setSearchModalOpen,
    searchModalTab,
    setSearchModalTab,
    searchInitialQuery,
    setSearchInitialQuery,
    prefs,
    updatePrefs,
    isOnline,
    openReader,
    setActiveTab,
    customTopics,
    createCustomTopic,
    addPassageToCustomTopic,
    removePassageFromCustomTopic,
    deleteCustomTopicById,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultHit[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [offlineNote, setOfflineNote] = useState<string | null>(null);
  const [quickBook, setQuickBook] = useState('gn');
  const [quickChapter, setQuickChapter] = useState(1);
  const [showQuickPicker, setShowQuickPicker] = useState(false);

  // Add Topic form state
  const [showAddTopicForm, setShowAddTopicForm] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicSubtitle, setNewTopicSubtitle] = useState('');
  const [includeVerse, setIncludeVerse] = useState(true);
  const [topicBook, setTopicBook] = useState('sl');
  const [topicChapter, setTopicChapter] = useState(23);
  const [topicVerse, setTopicVerse] = useState(1);
  const [savingTopic, setSavingTopic] = useState(false);

  // Add passage to an existing custom topic
  const [addingToTopicId, setAddingToTopicId] = useState<string | null>(null);
  const [addPassageBook, setAddPassageBook] = useState('jo');
  const [addPassageChapter, setAddPassageChapter] = useState(3);
  const [addPassageVerse, setAddPassageVerse] = useState(16);

  useEffect(() => {
    if (searchModalOpen && searchInitialQuery) {
      setQuery(searchInitialQuery);
      setSearchInitialQuery('');
    }
  }, [searchModalOpen, searchInitialQuery, setSearchInitialQuery]);

  const allTopics = useMemo(() => {
    const mappedCustom = customTopics.map((ct) => ({
      ...ct,
      isCustom: true,
    }));
    const mappedCurated = CURATED_TOPICS.map((ct) => ({
      ...ct,
      isCustom: false,
    }));
    return [...mappedCustom, ...mappedCurated];
  }, [customTopics]);

  const matchingTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allTopics;
    return allTopics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.passages.some((p) => p.text.toLowerCase().includes(q) || p.ref.toLowerCase().includes(q))
    );
  }, [query, allTopics]);

  useEffect(() => {
    if (!searchModalOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setTotalMatches(0);
      setOfflineNote(null);
      return;
    }

    const timer = window.setTimeout(async () => {
      setLoading(true);
      setOfflineNote(null);
      try {
        if (isOnline) {
          const res = await fetch(
            `/api/bible/search?q=${encodeURIComponent(trimmed)}&translation=${prefs.translation}&limit=60`
          );
          if (res.ok) {
            const data = (await res.json()) as {
              totalMatches: number;
              results: SearchResultHit[];
            };
            setResults(data.results);
            setTotalMatches(data.totalMatches);
            setLoading(false);
            return;
          }
        }
        const offline = await searchOfflineCachedBooks(trimmed, prefs.translation, 60);
        setResults(offline.results);
        setTotalMatches(offline.totalMatches);
        setOfflineNote(
          offline.searchedBooksCount === 0
            ? 'No books downloaded offline yet. Download books in Profile to search offline.'
            : `Offline search across ${offline.searchedBooksCount} downloaded books.`
        );
      } catch {
        const offline = await searchOfflineCachedBooks(trimmed, prefs.translation, 60);
        setResults(offline.results);
        setTotalMatches(offline.totalMatches);
        setOfflineNote(`Searched ${offline.searchedBooksCount} cached books offline.`);
      } finally {
        setLoading(false);
      }
    }, 240);

    return () => window.clearTimeout(timer);
  }, [query, prefs.translation, isOnline, searchModalOpen]);

  if (!searchModalOpen) return null;

  const selectedQuickMeta = BIBLE_BOOKS.find((b) => b.abbrev === quickBook) || BIBLE_BOOKS[0];
  const selectedTopicBookMeta = BOOK_BY_ABBREV[topicBook] || BIBLE_BOOKS[18];
  const maxTopicVerse = selectedTopicBookMeta.versesCount[topicChapter - 1] || 1;
  const selectedAddBookMeta = BOOK_BY_ABBREV[addPassageBook] || BIBLE_BOOKS[42];
  const maxAddVerse = selectedAddBookMeta.versesCount[addPassageChapter - 1] || 1;

  const resolvePassage = async (
    ab: string,
    ch: number,
    v: number
  ): Promise<TopicPassage | null> => {
    try {
      const { book } = await loadBibleBook(prefs.translation, ab, prefs.autoCacheChapters);
      const text = book.chapters[ch - 1]?.[v - 1];
      if (!text) return null;
      return {
        ref: `${book.name} ${ch}:${v}`,
        abbrev: ab,
        chapter: ch,
        verse: v,
        text,
      };
    } catch {
      return null;
    }
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim() || savingTopic) return;
    setSavingTopic(true);
    try {
      let initialPassage: TopicPassage | undefined;
      if (includeVerse) {
        const resolved = await resolvePassage(topicBook, topicChapter, topicVerse);
        if (!resolved) {
          showToast('Could not load that verse. Check offline cache or internet connection.');
          setSavingTopic(false);
          return;
        }
        initialPassage = resolved;
      }
      await createCustomTopic({
        title: newTopicTitle,
        subtitle: newTopicSubtitle,
        initialPassage,
      });
      setNewTopicTitle('');
      setNewTopicSubtitle('');
      setShowAddTopicForm(false);
      setQuery('');
    } finally {
      setSavingTopic(false);
    }
  };

  const handleAddPassageToTopic = async (topicId: string) => {
    const resolved = await resolvePassage(addPassageBook, addPassageChapter, addPassageVerse);
    if (!resolved) {
      showToast('Unable to load that verse right now.');
      return;
    }
    await addPassageToCustomTopic(topicId, resolved);
    setAddingToTopicId(null);
  };

  const highlightText = (text: string, term: string) => {
    if (!term.trim()) return text;
    const escaped = term.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, idx) =>
      part.toLowerCase() === term.trim().toLowerCase() ? (
        <mark key={idx} className="bg-amber-300/45 dark:bg-amber-500/30 text-inherit rounded px-0.5">
          {part}
        </mark>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--hw-bg)]/98"
      role="dialog"
      aria-modal="true"
      aria-label="Search Scripture and Topics"
    >
      <div className="max-w-3xl w-full mx-auto flex flex-col h-full px-4 pt-4 pb-6">
        {/* Top Search Bar */}
        <div className="flex items-center gap-2 pb-3">
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hw-surface-subtle cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 flex items-center gap-2 liquid-glass rounded-full px-4 min-h-[46px]">
            <Search className="w-4 h-4 hw-text-muted shrink-0" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim().length > 0 && matchingTopics.length === 0) {
                  setSearchModalTab('matches');
                }
              }}
              placeholder="Search verses, words, or topics (e.g. Hope, Peace, Anxiety)..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--hw-text-muted)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4 hw-text-muted" />
              </button>
            )}
          </div>
        </div>

        {/* Translation & Passage Picker Cards */}
        <div className="space-y-2.5 mb-3">
          <div className="liquid-glass rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
            <span className="text-sm font-medium truncate">
              {TRANSLATION_BY_ID[prefs.translation].subtitle}
            </span>
            <div className="flex items-center gap-1 p-1 rounded-xl hw-surface-subtle shrink-0">
              {BIBLE_TRANSLATIONS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => updatePrefs({ translation: tr.id })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition whitespace-nowrap ${
                    prefs.translation === tr.id ? 'hw-btn-primary' : 'hw-text-muted'
                  }`}
                >
                  {tr.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="liquid-glass rounded-2xl px-4 py-2.5">
            <button
              type="button"
              onClick={() => setShowQuickPicker((v) => !v)}
              className="w-full flex items-center justify-between text-left cursor-pointer min-h-[36px]"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl hw-surface-subtle flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Pick a passage</p>
                  <p className="text-xs hw-text-muted">Book · Chapter · Verse</p>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 hw-text-muted transition-transform ${showQuickPicker ? 'rotate-90' : ''}`} />
            </button>

            {showQuickPicker && (
              <div className="mt-3 pt-3 border-t hw-border flex flex-wrap items-center gap-2">
                <select
                  value={quickBook}
                  onChange={(e) => {
                    setQuickBook(e.target.value);
                    setQuickChapter(1);
                  }}
                  className="flex-1 min-w-[160px] rounded-xl px-3 py-2 text-sm hw-surface-subtle border hw-border bg-transparent outline-none"
                >
                  {BIBLE_BOOKS.map((b) => (
                    <option key={b.abbrev} value={b.abbrev} className="text-stone-900">
                      {b.name}
                    </option>
                  ))}
                </select>
                <select
                  value={quickChapter}
                  onChange={(e) => setQuickChapter(Number(e.target.value))}
                  className="w-28 rounded-xl px-3 py-2 text-sm hw-surface-subtle border hw-border bg-transparent outline-none font-mono-num"
                >
                  {Array.from({ length: selectedQuickMeta.chapters }, (_, i) => i + 1).map((ch) => (
                    <option key={ch} value={ch} className="text-stone-900">
                      Ch {ch}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => openReader(quickBook, quickChapter)}
                  className="min-h-[40px] px-4 rounded-xl hw-btn-primary text-sm font-semibold cursor-pointer"
                >
                  Open
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Topic vs Matches Segmented Control */}
        <div className="grid grid-cols-2 p-1 rounded-2xl hw-surface-subtle mb-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchModalTab('topic')}
            className={`min-h-[40px] rounded-xl text-sm font-semibold transition cursor-pointer ${
              searchModalTab === 'topic' ? 'hw-btn-primary shadow-sm' : 'hw-text-muted'
            }`}
          >
            Topic <span className="font-mono-num text-xs opacity-75 ml-1">{matchingTopics.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setSearchModalTab('matches')}
            className={`min-h-[40px] rounded-xl text-sm font-semibold transition cursor-pointer ${
              searchModalTab === 'matches' ? 'hw-btn-primary shadow-sm' : 'hw-text-muted'
            }`}
          >
            Matches <span className="font-mono-num text-xs opacity-75 ml-1">{totalMatches}</span>
          </button>
        </div>

        {/* Scrollable Results */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {searchModalTab === 'topic' ? (
            <>
              {/* Topic Action Strip & Quick Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex overflow-x-auto gap-1.5 py-1 flex-1">
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="px-3 py-1.5 rounded-xl hw-btn-primary text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      All Topics
                    </button>
                  )}
                  {allTopics.slice(0, 10).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setQuery(t.title)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition ${
                        query.toLowerCase() === t.title.toLowerCase()
                          ? 'hw-btn-primary'
                          : 'liquid-glass hw-text-muted hover:text-[var(--hw-text)]'
                      }`}
                    >
                      {t.title}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddTopicForm((v) => !v)}
                  className="min-h-[40px] px-3.5 rounded-2xl hw-btn-primary text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Topic</span>
                </button>
              </div>

              {/* Add Topic Form */}
              {showAddTopicForm && (
                <form
                  onSubmit={(e) => void handleCreateTopic(e)}
                  className="liquid-glass-strong rounded-3xl p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      <span>Create Custom Bible Topic</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddTopicForm(false)}
                      aria-label="Close add topic form"
                      className="p-1.5 rounded-full hw-surface-subtle cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      maxLength={50}
                      value={newTopicTitle}
                      onChange={(e) => setNewTopicTitle(e.target.value)}
                      placeholder="Topic title (e.g. Leadership, Family)"
                      className="rounded-2xl px-3.5 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
                    />
                    <input
                      type="text"
                      maxLength={120}
                      value={newTopicSubtitle}
                      onChange={(e) => setNewTopicSubtitle(e.target.value)}
                      placeholder="Short description..."
                      className="rounded-2xl px-3.5 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeVerse}
                        onChange={(e) => setIncludeVerse(e.target.checked)}
                        className="rounded"
                      />
                      <span>Include a starting Bible verse</span>
                    </label>

                    {includeVerse && (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={topicBook}
                          onChange={(e) => {
                            setTopicBook(e.target.value);
                            setTopicChapter(1);
                            setTopicVerse(1);
                          }}
                          className="flex-1 min-w-[140px] rounded-xl px-3 py-2 text-xs hw-surface-subtle border hw-border bg-transparent outline-none"
                        >
                          {BIBLE_BOOKS.map((b) => (
                            <option key={b.abbrev} value={b.abbrev} className="text-stone-900">
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={topicChapter}
                          onChange={(e) => {
                            setTopicChapter(Number(e.target.value));
                            setTopicVerse(1);
                          }}
                          className="w-24 rounded-xl px-3 py-2 text-xs hw-surface-subtle border hw-border bg-transparent outline-none font-mono-num"
                        >
                          {Array.from({ length: selectedTopicBookMeta.chapters }, (_, i) => i + 1).map((c) => (
                            <option key={c} value={c} className="text-stone-900">
                              Ch {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={topicVerse}
                          onChange={(e) => setTopicVerse(Number(e.target.value))}
                          className="w-24 rounded-xl px-3 py-2 text-xs hw-surface-subtle border hw-border bg-transparent outline-none font-mono-num"
                        >
                          {Array.from({ length: maxTopicVerse }, (_, i) => i + 1).map((v) => (
                            <option key={v} value={v} className="text-stone-900">
                              v. {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddTopicForm(false)}
                      className="min-h-[40px] px-4 rounded-xl hw-surface-subtle text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingTopic}
                      className="min-h-[40px] px-4 rounded-xl hw-btn-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {savingTopic ? 'Saving…' : 'Save Topic'}
                    </button>
                  </div>
                </form>
              )}

              {matchingTopics.length === 0 ? (
                <div className="liquid-glass rounded-3xl p-6 text-center space-y-3">
                  <p className="text-sm font-medium">No matching topics for “{query}”.</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setNewTopicTitle(query.trim());
                        setShowAddTopicForm(true);
                      }}
                      className="min-h-[40px] px-4 rounded-xl hw-btn-primary text-xs font-semibold cursor-pointer"
                    >
                      Create “{query.trim()}” Topic
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchModalTab('matches')}
                      className="min-h-[40px] px-4 rounded-xl hw-surface-subtle text-xs font-semibold cursor-pointer"
                    >
                      View {totalMatches} Bible Matches
                    </button>
                  </div>
                </div>
              ) : (
                matchingTopics.map((topic) => (
                  <div key={topic.id} className="space-y-2.5">
                    <div className="px-1 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs uppercase tracking-wider hw-text-muted">
                          {topic.isCustom ? 'Custom Topic' : 'Topic'} · {topic.passages.length}{' '}
                          {topic.passages.length === 1 ? 'passage' : 'passages'}
                        </p>
                        <h3 className="text-lg font-semibold">{topic.title}</h3>
                        <p className="text-xs hw-text-muted">{topic.subtitle}</p>
                      </div>

                      {topic.isCustom && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setAddingToTopicId(addingToTopicId === topic.id ? null : topic.id)
                            }
                            className="min-h-[36px] px-3 rounded-xl hw-surface-subtle text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Verse</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteCustomTopicById(topic.id)}
                            aria-label={`Delete ${topic.title}`}
                            className="min-h-[36px] min-w-[36px] rounded-xl hw-surface-subtle flex items-center justify-center hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {topic.isCustom && addingToTopicId === topic.id && (
                      <div className="liquid-glass rounded-2xl p-3.5 flex flex-wrap items-center gap-2">
                        <select
                          value={addPassageBook}
                          onChange={(e) => {
                            setAddPassageBook(e.target.value);
                            setAddPassageChapter(1);
                            setAddPassageVerse(1);
                          }}
                          className="flex-1 min-w-[130px] rounded-xl px-2.5 py-2 text-xs hw-surface-subtle border hw-border bg-transparent outline-none"
                        >
                          {BIBLE_BOOKS.map((b) => (
                            <option key={b.abbrev} value={b.abbrev} className="text-stone-900">
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={addPassageChapter}
                          onChange={(e) => {
                            setAddPassageChapter(Number(e.target.value));
                            setAddPassageVerse(1);
                          }}
                          className="w-20 rounded-xl px-2.5 py-2 text-xs hw-surface-subtle border hw-border bg-transparent outline-none font-mono-num"
                        >
                          {Array.from({ length: selectedAddBookMeta.chapters }, (_, i) => i + 1).map((c) => (
                            <option key={c} value={c} className="text-stone-900">
                              Ch {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={addPassageVerse}
                          onChange={(e) => setAddPassageVerse(Number(e.target.value))}
                          className="w-20 rounded-xl px-2.5 py-2 text-xs hw-surface-subtle border hw-border bg-transparent outline-none font-mono-num"
                        >
                          {Array.from({ length: maxAddVerse }, (_, i) => i + 1).map((v) => (
                            <option key={v} value={v} className="text-stone-900">
                              v. {v}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => void handleAddPassageToTopic(topic.id)}
                          className="min-h-[36px] px-3.5 rounded-xl hw-btn-primary text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    )}

                    <div className="space-y-2">
                      {topic.passages.length === 0 ? (
                        <div className="liquid-glass rounded-2xl p-4 text-xs hw-text-muted">
                          No passages added yet. Tap “+ Verse” above or tap any verse in the Bible Reader to add it here.
                        </div>
                      ) : (
                        topic.passages.map((p) => (
                          <div
                            key={`${topic.id}-${p.ref}`}
                            className="liquid-glass rounded-2xl p-4 flex items-start justify-between gap-3"
                          >
                            <button
                              type="button"
                              onClick={() => openReader(p.abbrev, p.chapter, p.verse)}
                              className="flex-1 text-left hover:opacity-85 transition cursor-pointer"
                            >
                              <p className="text-xs font-semibold hw-text-muted">{p.ref}</p>
                              <p className="font-scripture text-base leading-relaxed mt-1">{p.text}</p>
                            </button>
                            {topic.isCustom && (
                              <button
                                type="button"
                                onClick={() => void removePassageFromCustomTopic(topic.id, p.ref)}
                                aria-label={`Remove ${p.ref}`}
                                className="p-1.5 rounded-lg hw-text-muted hover:text-red-500 cursor-pointer shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))
              )}
            </>
          ) : !query.trim() ? (
            <div className="liquid-glass rounded-3xl p-8 text-center space-y-2">
              <p className="font-medium">Search across all 66 books</p>
              <p className="text-sm hw-text-muted">
                Enter a keyword like “grace”, “shepherd”, or “peace” to find every matching verse.
              </p>
            </div>
          ) : loading ? (
            <div className="liquid-glass rounded-3xl p-8 text-center text-sm hw-text-muted">
              Searching Scripture…
            </div>
          ) : (
            <div className="space-y-3">
              {offlineNote && (
                <div className="liquid-glass rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-xs hw-text-muted">
                  <span className="flex items-center gap-2">
                    <WifiOff className="w-3.5 h-3.5 shrink-0" />
                    {offlineNote}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchModalOpen(false);
                      setActiveTab('profile');
                    }}
                    className="font-semibold underline whitespace-nowrap cursor-pointer"
                  >
                    Offline Manager
                  </button>
                </div>
              )}

              <p className="text-xs hw-text-muted px-1 font-mono-num">
                Found {totalMatches} matches in {prefs.translation.toUpperCase()}
              </p>

              {results.length === 0 ? (
                <div className="liquid-glass rounded-3xl p-8 text-center text-sm hw-text-muted">
                  No verses found matching “{query}”.
                </div>
              ) : (
                results.map((hit) => (
                  <button
                    key={`${hit.abbrev}:${hit.chapter}:${hit.verse}`}
                    type="button"
                    onClick={() => openReader(hit.abbrev, hit.chapter, hit.verse)}
                    className="w-full liquid-glass rounded-2xl p-4 text-left hover:opacity-90 transition cursor-pointer"
                  >
                    <p className="text-xs font-semibold hw-text-muted">
                      {hit.bookName} {hit.chapter}:{hit.verse}
                    </p>
                    <p className="font-scripture text-base leading-relaxed mt-1">
                      {highlightText(hit.text, query)}
                    </p>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
