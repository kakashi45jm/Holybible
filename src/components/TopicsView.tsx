import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  History,
  Lightbulb,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BIBLE_BOOKS, BOOK_BY_ABBREV } from '../data/bibleMetadata';
import { CURATED_TOPICS } from '../data/curatedContent';
import { TOPIC_EXPLANATIONS } from '../data/topicExplanations';
import { loadBibleBook } from '../services/indexedDb';
import type { TopicPassage } from '../types/holyWord';

interface UnifiedTopic {
  id: string;
  title: string;
  category?: string;
  subtitle: string;
  passages: TopicPassage[];
  isCustom: boolean;
}

export const TopicsView: React.FC = () => {
  const {
    prefs,
    customTopics,
    topicViewRequest,
    clearTopicViewRequest,
    createCustomTopic,
    addPassageToCustomTopic,
    removePassageFromCustomTopic,
    deleteCustomTopicById,
    openReader,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'curated' | 'custom'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [explainLang, setExplainLang] = useState<'en' | 'tgl'>(
    prefs.translation === 'tgl' ? 'tgl' : 'en'
  );

  useEffect(() => {
    setExplainLang(prefs.translation === 'tgl' ? 'tgl' : 'en');
  }, [prefs.translation]);

  // Create new topic state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [includeVerse, setIncludeVerse] = useState(true);
  const [topicBook, setTopicBook] = useState('sl');
  const [topicChapter, setTopicChapter] = useState(23);
  const [topicVerse, setTopicVerse] = useState(1);
  const [savingTopic, setSavingTopic] = useState(false);

  // Add verse to an existing custom topic
  const [showAddVerse, setShowAddVerse] = useState(false);
  const [addBook, setAddBook] = useState('jo');
  const [addChapter, setAddChapter] = useState(3);
  const [addVerse, setAddVerse] = useState(16);
  const [addingVerse, setAddingVerse] = useState(false);

  const allTopics: UnifiedTopic[] = useMemo(() => {
    const customList: UnifiedTopic[] = customTopics.map((t) => ({
      id: t.id,
      title: t.title,
      category: 'Your Topics',
      subtitle: t.subtitle,
      passages: t.passages,
      isCustom: true,
    }));
    const curatedList: UnifiedTopic[] = CURATED_TOPICS.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category || 'Scripture Topic',
      subtitle: t.subtitle,
      passages: t.passages,
      isCustom: false,
    }));
    return [...customList, ...curatedList];
  }, [customTopics]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const t of CURATED_TOPICS) {
      if (t.category) seen.add(t.category);
    }
    return ['All', ...Array.from(seen)];
  }, []);

  // Honor deep-link requests from HomeDashboard or BookmarksLibrary
  useEffect(() => {
    if (!topicViewRequest) return;
    if (topicViewRequest.openAddForm) {
      setSelectedTopicId(null);
      setShowAddForm(true);
    } else if (topicViewRequest.topicIdOrTitle) {
      const needle = topicViewRequest.topicIdOrTitle.trim().toLowerCase();
      const match = allTopics.find(
        (t) => t.id.toLowerCase() === needle || t.title.toLowerCase() === needle
      );
      if (match) {
        setSelectedTopicId(match.id);
        setShowAddForm(false);
      } else {
        setQuery(topicViewRequest.topicIdOrTitle);
        setSelectedTopicId(null);
      }
    }
    clearTopicViewRequest();
  }, [topicViewRequest, allTopics, clearTopicViewRequest]);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTopics.filter((t) => {
      if (filterMode === 'curated' && t.isCustom) return false;
      if (filterMode === 'custom' && !t.isCustom) return false;
      if (filterMode !== 'custom' && selectedCategory !== 'All' && t.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const explanation = TOPIC_EXPLANATIONS[t.id];
      return (
        t.title.toLowerCase().includes(q) ||
        (t.category?.toLowerCase().includes(q) ?? false) ||
        t.subtitle.toLowerCase().includes(q) ||
        (explanation
          ? explanation.en.summary.toLowerCase().includes(q) ||
            explanation.en.origin.toLowerCase().includes(q) ||
            explanation.tgl.summary.toLowerCase().includes(q) ||
            explanation.tgl.origin.toLowerCase().includes(q)
          : false) ||
        t.passages.some(
          (p) => p.ref.toLowerCase().includes(q) || p.text.toLowerCase().includes(q)
        )
      );
    });
  }, [allTopics, filterMode, selectedCategory, query]);

  const isFilteredView =
    showAllTopics || Boolean(query.trim()) || selectedCategory !== 'All' || filterMode === 'custom';
  const displayedTopics = useMemo(
    () => (isFilteredView ? filteredTopics : filteredTopics.slice(0, 24)),
    [filteredTopics, isFilteredView]
  );

  const selectedTopic = useMemo(
    () => (selectedTopicId ? allTopics.find((t) => t.id === selectedTopicId) || null : null),
    [allTopics, selectedTopicId]
  );

  const selectedTopicBookMeta = BOOK_BY_ABBREV[topicBook] || BIBLE_BOOKS[18];
  const maxTopicVerse = selectedTopicBookMeta.versesCount[topicChapter - 1] || 1;
  const selectedAddBookMeta = BOOK_BY_ABBREV[addBook] || BIBLE_BOOKS[42];
  const maxAddVerse = selectedAddBookMeta.versesCount[addChapter - 1] || 1;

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
    if (!newTitle.trim() || savingTopic) return;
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
      const created = await createCustomTopic({
        title: newTitle,
        subtitle: newSubtitle,
        initialPassage,
      });
      setNewTitle('');
      setNewSubtitle('');
      setShowAddForm(false);
      setSelectedTopicId(created.id);
    } finally {
      setSavingTopic(false);
    }
  };

  const handleAddVerseToSelected = async () => {
    if (!selectedTopic || !selectedTopic.isCustom || addingVerse) return;
    setAddingVerse(true);
    try {
      const resolved = await resolvePassage(addBook, addChapter, addVerse);
      if (!resolved) {
        showToast('Unable to load that verse right now.');
        return;
      }
      await addPassageToCustomTopic(selectedTopic.id, resolved);
      setShowAddVerse(false);
    } finally {
      setAddingVerse(false);
    }
  };

  // Topic Detail Screen
  if (selectedTopic) {
    return (
      <div className="space-y-5 pb-28 lg:pb-12 pt-2 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedTopicId(null);
              setShowAddVerse(false);
            }}
            className="min-h-[42px] px-4 rounded-2xl liquid-glass liquid-press text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Topics</span>
          </button>

          {selectedTopic.isCustom && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddVerse((v) => !v)}
                className="min-h-[42px] px-4 rounded-2xl hw-btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Verse</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = selectedTopic.id;
                  setSelectedTopicId(null);
                  await deleteCustomTopicById(id);
                }}
                aria-label={`Delete ${selectedTopic.title}`}
                className="min-h-[42px] min-w-[42px] rounded-2xl liquid-glass flex items-center justify-center hw-text-muted hover:text-red-500 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Topic Title Card */}
        <section className="liquid-glass rounded-3xl p-6 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs hw-text-muted">
            <span className="uppercase tracking-wider font-semibold">
              {selectedTopic.isCustom ? 'Custom Topic' : selectedTopic.category || 'Scripture Topic'}
            </span>
            <span className="font-mono-num">
              {selectedTopic.passages.length}{' '}
              {selectedTopic.passages.length === 1 ? 'passage' : 'passages'}
            </span>
          </div>
          <h2 className="font-scripture text-2xl sm:text-3xl font-semibold tracking-tight">
            {selectedTopic.title}
          </h2>
          <p className="text-sm hw-text-muted leading-relaxed">{selectedTopic.subtitle}</p>
        </section>

        {/* Topic Explanation Card */}
        {!selectedTopic.isCustom && TOPIC_EXPLANATIONS[selectedTopic.id] && (() => {
          const info = TOPIC_EXPLANATIONS[selectedTopic.id][explainLang];
          const isTgl = explainLang === 'tgl';
          return (
            <section className="liquid-glass-strong rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl hw-surface-subtle flex items-center justify-center shrink-0">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-semibold">
                    {isTgl ? 'Pag-unawa sa Topic na Ito' : 'Understanding This Topic'}
                  </h3>
                </div>

                <div className="inline-flex p-0.5 rounded-xl hw-surface-subtle text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setExplainLang('tgl')}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      isTgl ? 'hw-btn-primary shadow-sm' : 'hw-text-muted'
                    }`}
                  >
                    Tagalog
                  </button>
                  <button
                    type="button"
                    onClick={() => setExplainLang('en')}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      !isTgl ? 'hw-btn-primary shadow-sm' : 'hw-text-muted'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider font-semibold hw-text-muted">
                    {isTgl ? 'Maikling Paliwanag' : 'Quick Overview'}
                  </p>
                  <p className="text-sm sm:text-[15px] leading-relaxed">{info.summary}</p>
                </div>

                <div className="pt-3 border-t hw-border space-y-1">
                  <p className="text-xs uppercase tracking-wider font-semibold hw-text-muted flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    <span>{isTgl ? 'Paano Ito Nagsimula' : 'How It Begins in the Bible'}</span>
                  </p>
                  <p className="text-sm sm:text-[15px] leading-relaxed hw-text-muted">
                    {info.origin}
                  </p>
                </div>

                <div className="pt-3 border-t hw-border space-y-1">
                  <p className="text-xs uppercase tracking-wider font-semibold hw-text-muted">
                    {isTgl ? 'Pangunahing Aral' : 'Key Takeaway'}
                  </p>
                  <p className="font-scripture text-base leading-relaxed">{info.takeaway}</p>
                </div>
              </div>
            </section>
          );
        })()}

        {/* Inline Add Verse Picker */}
        {selectedTopic.isCustom && showAddVerse && (
          <section className="liquid-glass-strong rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Add Scripture Verse</h3>
              <button
                type="button"
                onClick={() => setShowAddVerse(false)}
                aria-label="Close verse picker"
                className="w-8 h-8 rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={addBook}
                onChange={(e) => {
                  setAddBook(e.target.value);
                  setAddChapter(1);
                  setAddVerse(1);
                }}
                className="flex-1 min-w-[150px] rounded-xl px-3 py-2.5 text-sm hw-surface-subtle border hw-border bg-transparent outline-none"
              >
                {BIBLE_BOOKS.map((b) => (
                  <option key={b.abbrev} value={b.abbrev} className="text-stone-900">
                    {b.name}
                  </option>
                ))}
              </select>
              <select
                value={addChapter}
                onChange={(e) => {
                  setAddChapter(Number(e.target.value));
                  setAddVerse(1);
                }}
                className="w-24 rounded-xl px-3 py-2.5 text-sm hw-surface-subtle border hw-border bg-transparent outline-none font-mono-num"
              >
                {Array.from({ length: selectedAddBookMeta.chapters }, (_, i) => i + 1).map((c) => (
                  <option key={c} value={c} className="text-stone-900">
                    Ch {c}
                  </option>
                ))}
              </select>
              <select
                value={addVerse}
                onChange={(e) => setAddVerse(Number(e.target.value))}
                className="w-24 rounded-xl px-3 py-2.5 text-sm hw-surface-subtle border hw-border bg-transparent outline-none font-mono-num"
              >
                {Array.from({ length: maxAddVerse }, (_, i) => i + 1).map((v) => (
                  <option key={v} value={v} className="text-stone-900">
                    v. {v}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={addingVerse}
                onClick={() => void handleAddVerseToSelected()}
                className="min-h-[42px] px-4 rounded-xl hw-btn-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {addingVerse ? 'Adding…' : 'Save Verse'}
              </button>
            </div>
          </section>
        )}

        {/* Passages List */}
        {selectedTopic.passages.length === 0 ? (
          <div className="liquid-glass rounded-3xl p-8 text-center space-y-3">
            <p className="text-sm hw-text-muted">
              No verses saved in this topic yet. Tap “Add Verse” above or tap any verse inside the Bible Reader.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedTopic.passages.map((p) => (
              <div
                key={`${selectedTopic.id}-${p.ref}`}
                className="liquid-glass rounded-3xl p-5 flex items-start justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => openReader(p.abbrev, p.chapter, p.verse)}
                  className="flex-1 text-left space-y-2 cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wide uppercase hw-text-muted flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      {p.ref}
                    </span>
                    <span className="text-xs font-semibold flex items-center gap-1 opacity-75 group-hover:opacity-100">
                      <span>Read</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="font-scripture text-base sm:text-lg leading-relaxed">
                    “{p.text}”
                  </p>
                </button>
                {selectedTopic.isCustom && (
                  <button
                    type="button"
                    onClick={() => void removePassageFromCustomTopic(selectedTopic.id, p.ref)}
                    aria-label={`Remove ${p.ref}`}
                    className="p-2 rounded-xl hw-text-muted hover:text-red-500 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Main Topics Directory
  return (
    <div className="space-y-5 pb-28 lg:pb-12 pt-2">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider hw-text-muted">Scripture by Theme</p>
          <h2 className="font-scripture text-2xl sm:text-3xl font-semibold tracking-tight">
            Bible Topics
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="min-h-[44px] px-4 rounded-2xl hw-btn-primary text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Topic</span>
        </button>
      </header>

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 liquid-glass rounded-full px-4 min-h-[46px] flex items-center gap-2.5">
          <Search className="w-4 h-4 hw-text-muted shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics or verses (e.g. Peace, Hope, Healing)..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--hw-text-muted)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-1 rounded-full hw-text-muted hover:text-[var(--hw-text)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 p-1 rounded-2xl hw-surface-subtle shrink-0">
          {(
            [
              { id: 'all', label: `All (${allTopics.length})` },
              { id: 'curated', label: `Curated (${CURATED_TOPICS.length})` },
              { id: 'custom', label: `Yours (${customTopics.length})` },
            ] as Array<{ id: 'all' | 'curated' | 'custom'; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilterMode(tab.id);
                if (tab.id === 'custom') setSelectedCategory('All');
              }}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                filterMode === tab.id ? 'hw-btn-primary shadow-sm' : 'hw-text-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Strip */}
      {filterMode !== 'custom' && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  active
                    ? 'hw-btn-primary shadow-sm'
                    : 'liquid-glass hw-text-muted hover:text-[var(--hw-text)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Inline Create Topic Form */}
      {showAddForm && (
        <form
          onSubmit={(e) => void handleCreateTopic(e)}
          className="liquid-glass-strong rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Tag className="w-4 h-4" />
              <span>Create Custom Bible Topic</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="Close form"
              className="w-8 h-8 rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              maxLength={50}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Topic title (e.g. Family, Leadership)"
              className="rounded-2xl px-4 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
            />
            <input
              type="text"
              maxLength={120}
              value={newSubtitle}
              onChange={(e) => setNewSubtitle(e.target.value)}
              placeholder="Short description..."
              className="rounded-2xl px-4 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
            />
          </div>

          <div className="space-y-2.5">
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
                  className="flex-1 min-w-[150px] rounded-xl px-3 py-2 text-xs hw-surface-subtle border hw-border bg-transparent outline-none"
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
                  {Array.from({ length: selectedTopicBookMeta.chapters }, (_, i) => i + 1).map(
                    (c) => (
                      <option key={c} value={c} className="text-stone-900">
                        Ch {c}
                      </option>
                    )
                  )}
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
              onClick={() => setShowAddForm(false)}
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

      {/* Topics Grid */}
      {filteredTopics.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-8 text-center space-y-3 max-w-md mx-auto">
          <div className="w-14 h-14 rounded-2xl hw-surface-subtle flex items-center justify-center mx-auto">
            <Tag className="w-6 h-6 hw-text-muted" />
          </div>
          <p className="text-base font-semibold">
            {filterMode === 'custom' && !query.trim()
              ? 'No custom topics yet'
              : `No topics match “${query}”`}
          </p>
          <p className="text-xs hw-text-muted leading-relaxed">
            Create your own Bible topic to collect favorite verses for study, prayer, or teaching.
          </p>
          <button
            type="button"
            onClick={() => {
              if (query.trim()) setNewTitle(query.trim());
              setShowAddForm(true);
            }}
            className="min-h-[42px] px-4 rounded-2xl hw-btn-primary text-xs font-semibold cursor-pointer"
          >
            {query.trim() ? `Create “${query.trim()}” Topic` : 'Create First Topic'}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {displayedTopics.map((topic) => {
              const firstRef = topic.passages[0]?.ref;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicId(topic.id)}
                  className="liquid-glass liquid-press rounded-3xl p-5 text-left flex flex-col justify-between gap-4 min-h-[146px] hover:opacity-95 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs hw-text-muted">
                      <span className="inline-flex items-center gap-1.5 font-medium truncate">
                        <Tag className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {topic.isCustom ? 'Your Topic' : topic.category || 'Topic'}
                        </span>
                      </span>
                      <span className="font-mono-num shrink-0">
                        {topic.passages.length} {topic.passages.length === 1 ? 'verse' : 'verses'}
                      </span>
                    </div>
                    <h3 className="font-scripture text-xl font-semibold tracking-tight">
                      {topic.title}
                    </h3>
                    <p className="text-xs hw-text-muted leading-relaxed line-clamp-2">
                      {topic.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t hw-border text-xs">
                    <span className="hw-text-muted truncate pr-2">
                      {firstRef
                        ? topic.passages.length > 1
                          ? `${firstRef} · +${topic.passages.length - 1} more`
                          : firstRef
                        : 'Tap to add verses'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>

          {!isFilteredView && filteredTopics.length > displayedTopics.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setShowAllTopics(true)}
                className="min-h-[44px] px-6 rounded-2xl liquid-glass liquid-press text-sm font-semibold cursor-pointer"
              >
                Show all {filteredTopics.length} topics
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
