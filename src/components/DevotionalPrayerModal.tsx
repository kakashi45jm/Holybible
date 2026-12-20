import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Moon,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EVENING_PRAYER_IMAGE, HERO_MORNING_IMAGE, getDevotionalForDate } from '../data/curatedContent';
import { saveDevotionalToCache } from '../services/indexedDb';
import { getTodayDateKey } from '../services/preferences';
import type { PrayerItem } from '../types/holyWord';

export const DevotionalPrayerModal: React.FC = () => {
  const {
    devotionalOpen,
    setDevotionalOpen,
    openReader,
    prayers,
    upsertPrayer,
    deletePrayerById,
  } = useApp();

  const [tab, setTab] = useState<'devotional' | 'journal'>('devotional');
  const [prayerTimeMode, setPrayerTimeMode] = useState<'morning' | 'evening'>(() =>
    new Date().getHours() < 16 ? 'morning' : 'evening'
  );
  const [prayerTitle, setPrayerTitle] = useState('');
  const [prayerBody, setPrayerBody] = useState('');
  const [prayerCat, setPrayerCat] = useState<PrayerItem['category']>('personal');

  const todayKey = useMemo(() => getTodayDateKey(), []);
  const devotional = useMemo(() => {
    const entry = getDevotionalForDate(todayKey);
    void saveDevotionalToCache(entry);
    return entry;
  }, [todayKey]);

  if (!devotionalOpen) return null;

  const handleAddPrayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prayerTitle.trim() || !prayerBody.trim()) return;
    await upsertPrayer({
      title: prayerTitle,
      body: prayerBody,
      category: prayerCat,
      answered: false,
    });
    setPrayerTitle('');
    setPrayerBody('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:p-4"
      onClick={() => setDevotionalOpen(false)}
    >
      <div
        className="liquid-glass-strong w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[90dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b hw-border shrink-0">
          <div>
            <p className="text-xs hw-text-muted">{devotional.dateKey} · Daily Spiritual Rhythm</p>
            <h3 className="font-scripture text-xl font-semibold">Devotional & Prayer</h3>
          </div>
          <button
            type="button"
            onClick={() => setDevotionalOpen(false)}
            aria-label="Close devotional modal"
            className="min-h-[40px] min-w-[40px] rounded-full hw-surface-subtle flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Control */}
        <div className="px-5 pt-3 shrink-0">
          <div className="grid grid-cols-2 p-1 rounded-2xl hw-surface-subtle">
            <button
              type="button"
              onClick={() => setTab('devotional')}
              className={`min-h-[40px] rounded-xl text-sm font-semibold cursor-pointer ${
                tab === 'devotional' ? 'hw-btn-primary' : 'hw-text-muted'
              }`}
            >
              Today’s Devotional
            </button>
            <button
              type="button"
              onClick={() => setTab('journal')}
              className={`min-h-[40px] rounded-xl text-sm font-semibold cursor-pointer ${
                tab === 'journal' ? 'hw-btn-primary' : 'hw-text-muted'
              }`}
            >
              Prayer Journal ({prayers.length})
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {tab === 'devotional' ? (
            <>
              <div className="relative overflow-hidden rounded-3xl min-h-[190px] flex flex-col justify-end">
                <img
                  src={prayerTimeMode === 'morning' ? HERO_MORNING_IMAGE : EVENING_PRAYER_IMAGE}
                  alt={prayerTimeMode === 'morning' ? 'Morning sanctuary light' : 'Quiet twilight lake'}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
                <div className="relative z-10 p-5 text-white space-y-1.5">
                  <p className="text-xs text-white/80">
                    {devotional.theme} · {devotional.reference}
                  </p>
                  <h4 className="font-scripture text-2xl font-semibold">{devotional.title}</h4>
                </div>
              </div>

              <blockquote className="p-4 rounded-2xl hw-surface-subtle space-y-2">
                <p className="font-scripture text-base leading-relaxed">“{devotional.verseText}”</p>
                <div className="flex items-center justify-between text-xs hw-text-muted">
                  <span>{devotional.reference} (KJV)</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDevotionalOpen(false);
                      openReader(devotional.abbrev, devotional.chapter, devotional.verse);
                    }}
                    className="font-semibold text-[var(--hw-text)] flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read Chapter</span>
                  </button>
                </div>
              </blockquote>

              <div className="space-y-2">
                <h5 className="text-sm font-semibold">Daily Bible Reflection</h5>
                <p className="text-sm leading-relaxed hw-text-muted">{devotional.reflection}</p>
              </div>

              {/* Morning & Evening Prayer Switcher */}
              <div className="liquid-glass rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-sm font-semibold">Guided Prayer</h5>
                  <div className="flex items-center gap-1 p-1 rounded-xl hw-surface-subtle">
                    <button
                      type="button"
                      onClick={() => setPrayerTimeMode('morning')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                        prayerTimeMode === 'morning' ? 'hw-btn-primary' : 'hw-text-muted'
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>Morning</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrayerTimeMode('evening')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                        prayerTimeMode === 'evening' ? 'hw-btn-primary' : 'hw-text-muted'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Evening</span>
                    </button>
                  </div>
                </div>
                <p className="font-scripture text-base leading-relaxed italic">
                  {prayerTimeMode === 'morning' ? devotional.morningPrayer : devotional.eveningPrayer}
                </p>
              </div>

              <div className="p-4 rounded-2xl hw-surface-subtle space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider hw-text-muted">
                  Reflection Prompt
                </p>
                <p className="text-sm">{devotional.reflectionPrompt}</p>
              </div>
            </>
          ) : (
            <div className="space-y-5">
              <form onSubmit={(e) => void handleAddPrayer(e)} className="liquid-glass rounded-3xl p-5 space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  <span>Add Personal Prayer</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    value={prayerTitle}
                    onChange={(e) => setPrayerTitle(e.target.value)}
                    placeholder="Prayer title..."
                    className="sm:col-span-2 rounded-2xl px-3.5 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
                  />
                  <select
                    value={prayerCat}
                    onChange={(e) => setPrayerCat(e.target.value as PrayerItem['category'])}
                    className="rounded-2xl px-3 py-2.5 text-sm hw-surface-subtle border hw-border bg-transparent outline-none"
                  >
                    <option value="personal" className="text-stone-900">Personal</option>
                    <option value="gratitude" className="text-stone-900">Gratitude</option>
                    <option value="intercession" className="text-stone-900">Intercession</option>
                    <option value="guidance" className="text-stone-900">Guidance</option>
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={prayerBody}
                  onChange={(e) => setPrayerBody(e.target.value)}
                  placeholder="Write your prayer request or thanksgiving..."
                  className="w-full rounded-2xl px-3.5 py-2.5 text-sm hw-surface-subtle border hw-border outline-none resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[42px] px-5 rounded-2xl hw-btn-primary text-sm font-semibold cursor-pointer"
                  >
                    Save to Prayer List
                  </button>
                </div>
              </form>

              {prayers.length === 0 ? (
                <div className="text-center py-6 text-sm hw-text-muted">
                  Your prayer journal is stored privately on this device. Add your first prayer above.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {prayers.map((p) => (
                    <div key={p.id} className="liquid-glass rounded-2xl p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-xs hw-text-muted">
                            <span className="capitalize">{p.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                            {p.answered && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                  Answered
                                </span>
                              </>
                            )}
                          </div>
                          <h5 className="font-semibold text-base mt-0.5">{p.title}</h5>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              void upsertPrayer({ ...p, answered: !p.answered })
                            }
                            aria-label="Toggle answered prayer"
                            className={`min-h-[36px] px-2.5 rounded-xl text-xs font-medium flex items-center gap-1 cursor-pointer ${
                              p.answered ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'hw-surface-subtle'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{p.answered ? 'Answered' : 'Mark Answered'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void deletePrayerById(p.id)}
                            aria-label="Delete prayer"
                            className="p-2 rounded-xl hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed hw-text-muted whitespace-pre-wrap">{p.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
