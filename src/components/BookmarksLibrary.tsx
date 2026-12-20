import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  FolderPlus,
  Heart,
  Highlighter,
  History,
  NotebookPen,
  Plus,
  Search,
  Tag,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BOOK_BY_ABBREV } from '../data/bibleMetadata';

type LibraryTab = 'bookmarks' | 'highlights' | 'notes' | 'collections' | 'topics' | 'history';

export const BookmarksLibrary: React.FC = () => {
  const {
    bookmarks,
    highlights,
    notes,
    collections,
    customTopics,
    history,
    prefs,
    openReader,
    openTopicsModal,
    deleteBookmarkById,
    setVerseHighlight,
    deleteNoteById,
    createCollection,
    deleteCollectionById,
    deleteCustomTopicById,
    toggleFavoriteChapter,
  } = useApp();

  const [subTab, setSubTab] = useState<LibraryTab>('bookmarks');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('all');
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [showNewColForm, setShowNewColForm] = useState(false);

  const qLower = searchQuery.trim().toLowerCase();

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((b) => {
      if (selectedCollectionId !== 'all' && b.collectionId !== selectedCollectionId) return false;
      if (!qLower) return true;
      return (
        b.bookName.toLowerCase().includes(qLower) ||
        b.text.toLowerCase().includes(qLower) ||
        `${b.chapter}:${b.verse}`.includes(qLower)
      );
    });
  }, [bookmarks, selectedCollectionId, qLower]);

  const filteredHighlights = useMemo(() => {
    return highlights.filter((h) => {
      if (!qLower) return true;
      return h.bookName.toLowerCase().includes(qLower) || h.text.toLowerCase().includes(qLower);
    });
  }, [highlights, qLower]);

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      if (!qLower) return true;
      return (
        n.title.toLowerCase().includes(qLower) ||
        n.body.toLowerCase().includes(qLower) ||
        n.bookName.toLowerCase().includes(qLower)
      );
    });
  }, [notes, qLower]);

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    await createCollection(newColName, newColDesc);
    setNewColName('');
    setNewColDesc('');
    setShowNewColForm(false);
  };

  return (
    <div className="space-y-5 pb-28 lg:pb-12 pt-2">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider hw-text-muted">Library</p>
          <h2 className="font-scripture text-2xl sm:text-3xl font-semibold tracking-tight">
            Bookmarks & Study Notes
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowNewColForm((v) => !v)}
          className="min-h-[44px] px-4 rounded-2xl liquid-glass text-sm font-medium flex items-center gap-2 cursor-pointer"
        >
          <FolderPlus className="w-4 h-4" />
          <span>New Collection</span>
        </button>
      </header>

      {/* Search Saved Content */}
      <div className="liquid-glass rounded-full px-4 min-h-[46px] flex items-center gap-2.5">
        <Search className="w-4 h-4 hw-text-muted shrink-0" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search notes, bookmarks, highlights..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--hw-text-muted)]"
        />
      </div>

      {/* Create Collection Form */}
      {showNewColForm && (
        <form onSubmit={(e) => void handleCreateCollection(e)} className="liquid-glass rounded-3xl p-5 space-y-3">
          <h3 className="text-sm font-semibold">Create Collection</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="Collection name (e.g. Promises)"
              className="rounded-2xl px-3.5 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
            />
            <input
              type="text"
              value={newColDesc}
              onChange={(e) => setNewColDesc(e.target.value)}
              placeholder="Short description..."
              className="rounded-2xl px-3.5 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewColForm(false)}
              className="min-h-[40px] px-4 rounded-xl hw-surface-subtle text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-xl hw-btn-primary text-xs font-semibold cursor-pointer"
            >
              Save Collection
            </button>
          </div>
        </form>
      )}

      {/* Segmented Liquid Glass Tabs */}
      <div className="flex overflow-x-auto gap-1 p-1.5 rounded-2xl hw-surface-subtle">
        {(
          [
            { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, count: bookmarks.length },
            { id: 'highlights', label: 'Highlights', icon: Highlighter, count: highlights.length },
            { id: 'notes', label: 'Notes', icon: NotebookPen, count: notes.length },
            { id: 'collections', label: 'Collections', icon: FolderPlus, count: collections.length },
            { id: 'topics', label: 'Topics', icon: Tag, count: customTopics.length },
            { id: 'history', label: 'History', icon: History, count: history.length },
          ] as Array<{ id: LibraryTab; label: string; icon: React.ComponentType<{ className?: string }>; count: number }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`flex-1 min-h-[40px] px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                active ? 'hw-btn-primary shadow-sm' : 'hw-text-muted hover:text-[var(--hw-text)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
              <span className="font-mono-num opacity-75">{tab.count}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tab Content */}
      {subTab === 'bookmarks' && (
        <div className="space-y-4">
          {collections.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCollectionId('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  selectedCollectionId === 'all' ? 'hw-btn-primary' : 'liquid-glass hw-text-muted'
                }`}
              >
                All Collections
              </button>
              {collections.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCollectionId(c.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    selectedCollectionId === c.id ? 'hw-btn-primary' : 'liquid-glass hw-text-muted'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          {filteredBookmarks.length === 0 ? (
            <EmptyLibraryCard
              icon={<Bookmark className="w-8 h-8 hw-text-muted" />}
              title="No bookmarks yet"
              body="Tap any verse while reading, then tap Bookmark. Every verse you save is gathered here for offline and online study."
              onAction={() => openReader(prefs.lastRead.abbrev, prefs.lastRead.chapter)}
              actionLabel="Open Bible Reader"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredBookmarks.map((bm) => {
                const col = collections.find((c) => c.id === bm.collectionId);
                return (
                  <div key={bm.id} className="liquid-glass rounded-3xl p-5 flex flex-col justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openReader(bm.abbrev, bm.chapter, bm.verse)}
                      className="text-left space-y-1.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs hw-text-muted">
                        <span className="font-semibold text-[var(--hw-text)]">
                          {bm.bookName} {bm.chapter}:{bm.verse} · {bm.translation.toUpperCase()}
                        </span>
                        <span>{col?.name || 'Favorites'}</span>
                      </div>
                      <p className="font-scripture text-base leading-relaxed">“{bm.text}”</p>
                    </button>
                    <div className="flex items-center justify-between pt-2 border-t hw-border text-xs hw-text-muted">
                      <span>{new Date(bm.createdAt).toLocaleDateString()}</span>
                      <button
                        type="button"
                        onClick={() => void deleteBookmarkById(bm.id)}
                        aria-label="Delete bookmark"
                        className="p-2 rounded-xl hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {subTab === 'highlights' && (
        filteredHighlights.length === 0 ? (
          <EmptyLibraryCard
            icon={<Highlighter className="w-8 h-8 hw-text-muted" />}
            title="No highlights yet"
            body="Tap any verse while reading to apply a Gold, Sage, Sky, or Rose highlight."
            onAction={() => openReader(prefs.lastRead.abbrev, prefs.lastRead.chapter)}
            actionLabel="Read Scripture"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredHighlights.map((hl) => (
              <div key={hl.id} className="liquid-glass rounded-3xl p-5 flex flex-col justify-between gap-3">
                <button
                  type="button"
                  onClick={() => openReader(hl.abbrev, hl.chapter, hl.verse)}
                  className="text-left space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs hw-text-muted">
                    <span className="font-semibold text-[var(--hw-text)]">
                      {hl.bookName} {hl.chapter}:{hl.verse}
                    </span>
                    <span className="capitalize">{hl.color} highlight</span>
                  </div>
                  <p className={`font-scripture text-base leading-relaxed p-2 rounded-xl verse-hl-${hl.color}`}>
                    “{hl.text}”
                  </p>
                </button>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      void setVerseHighlight({
                        abbrev: hl.abbrev,
                        bookName: hl.bookName,
                        chapter: hl.chapter,
                        verse: hl.verse,
                        translation: hl.translation,
                        text: hl.text,
                        color: null,
                      })
                    }
                    className="text-xs hw-text-muted hover:text-red-500 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {subTab === 'notes' && (
        filteredNotes.length === 0 ? (
          <EmptyLibraryCard
            icon={<NotebookPen className="w-8 h-8 hw-text-muted" />}
            title="No study notes yet"
            body="Tap a verse in the Bible Reader and choose Note to record personal reflections and sermon insights."
            onAction={() => openReader(prefs.lastRead.abbrev, prefs.lastRead.chapter)}
            actionLabel="Start Reading"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredNotes.map((n) => (
              <div key={n.id} className="liquid-glass rounded-3xl p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs hw-text-muted">
                    <button
                      type="button"
                      onClick={() => openReader(n.abbrev, n.chapter, n.verse)}
                      className="font-semibold text-[var(--hw-text)] hover:underline cursor-pointer"
                    >
                      {n.bookName} {n.chapter}:{n.verse}
                    </button>
                    <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-semibold text-base">{n.title}</h4>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{n.body}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t hw-border">
                  <button
                    type="button"
                    onClick={() => openReader(n.abbrev, n.chapter, n.verse)}
                    className="text-xs font-semibold hover:underline cursor-pointer"
                  >
                    Open Passage
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteNoteById(n.id)}
                    aria-label="Delete note"
                    className="p-2 rounded-xl hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {subTab === 'collections' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {collections.map((c) => {
            const count = bookmarks.filter((b) => b.collectionId === c.id).length;
            return (
              <div key={c.id} className="liquid-glass rounded-3xl p-5 flex flex-col justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-base">{c.name}</h4>
                  <p className="text-xs hw-text-muted mt-1">{c.description || 'Personal scripture collection'}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t hw-border text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCollectionId(c.id);
                      setSubTab('bookmarks');
                    }}
                    className="font-semibold hover:underline cursor-pointer font-mono-num"
                  >
                    {count} verses →
                  </button>
                  {!['favorites', 'comfort', 'study'].includes(c.id) && (
                    <button
                      type="button"
                      onClick={() => void deleteCollectionById(c.id)}
                      aria-label="Delete collection"
                      className="p-1.5 rounded-lg hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'topics' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs hw-text-muted">Custom Bible topics saved on this device</p>
            <button
              type="button"
              onClick={() => openTopicsModal()}
              className="min-h-[38px] px-3.5 rounded-xl hw-btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Topic</span>
            </button>
          </div>

          {customTopics.length === 0 ? (
            <EmptyLibraryCard
              icon={<Tag className="w-8 h-8 hw-text-muted" />}
              title="No custom topics yet"
              body="Create your own Bible topics to gather verses on marriage, leadership, perseverance, or any theme you study."
              onAction={() => openTopicsModal()}
              actionLabel="Browse & Add Topics"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {customTopics.map((topic) => (
                <div key={topic.id} className="liquid-glass rounded-3xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-base">{topic.title}</h4>
                      <p className="text-xs hw-text-muted mt-0.5">{topic.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteCustomTopicById(topic.id)}
                      aria-label={`Delete ${topic.title}`}
                      className="p-2 rounded-xl hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {topic.passages.length === 0 ? (
                    <p className="text-xs hw-text-muted">No verses added yet.</p>
                  ) : (
                    <div className="space-y-2 pt-2 border-t hw-border">
                      {topic.passages.map((p) => (
                        <button
                          key={p.ref}
                          type="button"
                          onClick={() => openReader(p.abbrev, p.chapter, p.verse)}
                          className="w-full text-left p-2.5 rounded-xl hw-surface-subtle hover:opacity-85 cursor-pointer"
                        >
                          <p className="text-xs font-semibold">{p.ref}</p>
                          <p className="font-scripture text-xs hw-text-muted line-clamp-2 mt-0.5">{p.text}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'history' && (
        <div className="space-y-6">
          {/* Favorite Chapters */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold">Favorite Chapters</h3>
            {prefs.favoriteChapters.length === 0 ? (
              <p className="text-xs hw-text-muted">No favorite chapters saved yet. Toggle the heart inside Reader Appearance.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {prefs.favoriteChapters.map((key) => {
                  const [ab, chStr] = key.split(':');
                  const ch = Number(chStr);
                  const meta = BOOK_BY_ABBREV[ab];
                  return (
                    <div key={key} className="liquid-glass rounded-2xl p-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openReader(ab, ch)}
                        className="font-scripture font-semibold text-left truncate cursor-pointer"
                      >
                        {meta?.name || ab} {ch}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavoriteChapter(ab, ch)}
                        aria-label="Remove favorite chapter"
                        className="p-1.5 text-rose-500 cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recently Visited Chapters */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold">Reading History</h3>
            {history.length === 0 ? (
              <EmptyLibraryCard
                icon={<BookOpen className="w-8 h-8 hw-text-muted" />}
                title="No reading history yet"
                body="Chapters you read will be recorded automatically for quick return."
                onAction={() => openReader('gn', 1)}
                actionLabel="Open Genesis 1"
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {history.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => openReader(h.abbrev, h.chapter)}
                    className="liquid-glass rounded-2xl p-4 flex items-center justify-between text-left hover:opacity-90 cursor-pointer"
                  >
                    <div>
                      <p className="font-scripture text-base font-semibold">
                        {h.bookName} {h.chapter}
                      </p>
                      <p className="text-xs hw-text-muted mt-0.5">{h.translation.toUpperCase()}</p>
                    </div>
                    <span className="text-xs hw-text-muted font-mono-num">
                      {new Date(h.visitedAt).toLocaleDateString()}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const EmptyLibraryCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  body: string;
  actionLabel: string;
  onAction: () => void;
}> = ({ icon, title, body, actionLabel, onAction }) => (
  <div className="liquid-glass rounded-3xl p-8 text-center max-w-md mx-auto space-y-3">
    <div className="w-16 h-16 rounded-2xl hw-surface-subtle mx-auto flex items-center justify-center">
      {icon}
    </div>
    <h3 className="text-lg font-semibold">{title}</h3>
    <p className="text-sm hw-text-muted leading-relaxed">{body}</p>
    <button
      type="button"
      onClick={onAction}
      className="min-h-[44px] px-5 rounded-2xl hw-btn-primary text-sm font-semibold cursor-pointer"
    >
      {actionLabel}
    </button>
  </div>
);
