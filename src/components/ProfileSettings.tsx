import React, { useMemo, useRef, useState } from 'react';
import {
  Bell,
  Camera,
  Check,
  Download,
  HeartHandshake,
  LogIn,
  LogOut,
  Send,
  Shield,
  Shuffle,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BlueBadge } from './BlueBadge';
import { getVerseOfTheDay } from '../data/curatedContent';
import { BIBLE_TRANSLATIONS } from '../data/translations';
import {
  clearOfflineBooks,
  clearReadingHistory,
  downloadTranslationForOffline,
  exportUserLibraryData,
  importUserLibraryData,
} from '../services/indexedDb';
import { getTodayDateKey } from '../services/preferences';
import type { AppearanceTheme, BibleTranslation } from '../types/holyWord';

export const ProfileSettings: React.FC = () => {
  const {
    prefs,
    updatePrefs,
    isOnline,
    authUser,
    userProfile,
    isAdmin,
    setAdminPanelOpen,
    setAuthModalOpen,
    signOutAccount,
    uploadProfileAvatar,
    sendRandomVerseNotification,
    downloadedKjvCount,
    downloadedBbeCount,
    downloadedTglCount,
    refreshDownloadedCounts,
    refreshLibrary,
    setDevotionalOpen,
    showToast,
  } = useApp();

  const [downloadingTranslation, setDownloadingTranslation] = useState<BibleTranslation | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<{
    done: number;
    total: number;
    name: string;
  } | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const backupFileInputRef = useRef<HTMLInputElement>(null);
  const avatarFileInputRef = useRef<HTMLInputElement>(null);

  const votd = useMemo(() => getVerseOfTheDay(getTodayDateKey()), []);
  const votdText = votd[prefs.translation];
  const avatarSrc = userProfile?.avatarDataUrl || prefs.avatarDataUrl || authUser?.photoURL || '';
  const displayName = userProfile?.displayName || prefs.guestName;

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      await uploadProfileAvatar(file);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to upload photo');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleDownloadOffline = async (translation: BibleTranslation) => {
    if (!isOnline) {
      showToast('Connect to the internet to download Bible books.');
      return;
    }
    setDownloadingTranslation(translation);
    try {
      await downloadTranslationForOffline(translation, (done, total, name) => {
        setDownloadProgress({ done, total, name });
      });
      await refreshDownloadedCounts();
      showToast(`All 66 books of ${translation.toUpperCase()} saved for offline reading`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Download interrupted');
    } finally {
      setDownloadingTranslation(null);
      setDownloadProgress(null);
    }
  };

  const handleClearOffline = async (translation: BibleTranslation) => {
    await clearOfflineBooks(translation);
    await refreshDownloadedCounts();
    showToast(`Cleared offline ${translation.toUpperCase()} cache`);
  };

  const handleExportBackup = async () => {
    const json = await exportUserLibraryData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `holy-word-backup-${getTodayDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Library backup exported');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      const { importedCount } = await importUserLibraryData(content);
      await refreshLibrary();
      showToast(`Imported ${importedCount} library items`);
    } catch {
      showToast('Invalid backup JSON file');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 pb-28 lg:pb-12 pt-2 max-w-4xl">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider hw-text-muted">
            {authUser ? 'Permanent Account & Preferences' : 'Profile & Preferences'}
          </p>
          <h2 className="font-scripture text-2xl sm:text-3xl font-semibold tracking-tight">
            Profile & Settings
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setAdminPanelOpen(true)}
              className="min-h-[44px] px-4 rounded-2xl hw-btn-primary text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Panel</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDevotionalOpen(true)}
            className="min-h-[44px] px-4 rounded-2xl liquid-glass liquid-press text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>Prayer Journal</span>
          </button>
        </div>
      </header>

      {/* Account & Permanent Profile Photo */}
      <section className="liquid-glass rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              disabled={uploadingPhoto}
              onClick={() => avatarFileInputRef.current?.click()}
              aria-label="Upload profile photo"
              className="relative w-16 h-16 rounded-2xl hw-btn-primary overflow-hidden flex items-center justify-center shrink-0 group cursor-pointer"
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-6 h-6" />
              )}
              <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Camera className="w-4 h-4" />
              </span>
            </button>

            <input
              ref={avatarFileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleAvatarSelected(e)}
              className="hidden"
            />

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-base truncate">{displayName}</h3>
                {userProfile?.hasBlueBadge && <BlueBadge />}
              </div>
              <p className="text-xs hw-text-muted truncate">
                {authUser
                  ? `${authUser.email || 'Signed In'} · Account & photo saved permanently`
                  : 'Guest Mode · Sign in to save account & photo permanently'}
              </p>
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => avatarFileInputRef.current?.click()}
                className="mt-1.5 text-xs font-semibold hover:underline cursor-pointer"
              >
                {uploadingPhoto
                  ? 'Saving photo…'
                  : avatarSrc
                    ? 'Change profile photo'
                    : 'Upload profile photo'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setAdminPanelOpen(true)}
                className="min-h-[42px] px-4 rounded-2xl liquid-glass liquid-press text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Shield className="w-4 h-4 text-[#0A84FF]" />
                <span>Admin Controls</span>
              </button>
            )}
            {authUser ? (
              <button
                type="button"
                onClick={() => void signOutAccount()}
                className="min-h-[42px] px-4 rounded-2xl hw-surface-subtle text-xs font-semibold flex items-center gap-2 hover:text-red-500 transition cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="min-h-[42px] px-4 rounded-2xl hw-btn-primary text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Register</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t hw-border">
          <label className="space-y-1.5">
            <span className="text-xs font-medium hw-text-muted">Display Name</span>
            <input
              type="text"
              value={prefs.guestName}
              maxLength={60}
              onChange={(e) => updatePrefs({ guestName: e.target.value || 'Friend' })}
              className="w-full rounded-2xl px-4 py-2.5 text-sm hw-surface-subtle border hw-border outline-none"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium hw-text-muted">Interface Language</span>
            <select
              value={prefs.language}
              onChange={(e) => updatePrefs({ language: e.target.value })}
              className="w-full rounded-2xl px-4 py-2.5 text-sm hw-surface-subtle border hw-border bg-transparent outline-none"
            >
              <option value="English" className="text-stone-900">
                English
              </option>
              <option value="English (UK)" className="text-stone-900">
                English (UK)
              </option>
              <option value="Tagalog" className="text-stone-900">
                Tagalog
              </option>
            </select>
          </label>
        </div>
      </section>

      {/* Appearance */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider hw-text-muted px-1">
          Appearance
        </h3>
        <div className="liquid-glass rounded-3xl p-4 grid grid-cols-4 gap-2.5">
          {(
            [
              { id: 'dawn', label: 'Dawn', bg: '#FFFFFF' },
              { id: 'ember', label: 'Ember', bg: '#F5E7C8' },
              { id: 'paper', label: 'Paper', bg: '#EFECE6' },
              { id: 'vigil', label: 'Vigil', bg: '#0E1014' },
            ] as Array<{ id: AppearanceTheme; label: string; bg: string }>
          ).map((item) => {
            const active = prefs.theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updatePrefs({ theme: item.id })}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-2 transition liquid-press cursor-pointer ${
                  active
                    ? 'border-[var(--hw-text)] hw-surface-subtle'
                    : 'border-transparent hover:bg-black/5'
                }`}
              >
                <span
                  className="w-9 h-9 rounded-full border border-black/20 shadow-inner"
                  style={{ backgroundColor: item.bg }}
                />
                <span className="text-xs font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Reading Preferences */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider hw-text-muted px-1">
          Reading Preferences
        </h3>
        <div className="liquid-glass rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Default Translation</p>
              <p className="text-xs hw-text-muted">Open-licensed Scripture texts (English & Tagalog)</p>
            </div>
            <div className="flex gap-1 p-1 rounded-2xl hw-surface-subtle">
              {BIBLE_TRANSLATIONS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => updatePrefs({ translation: tr.id })}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    prefs.translation === tr.id ? 'hw-btn-primary' : 'hw-text-muted'
                  }`}
                >
                  {tr.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t hw-border">
            <div>
              <p className="text-sm font-semibold">Scripture Font Size</p>
              <p className="text-xs hw-text-muted font-mono-num">
                {prefs.fontSize}px · {prefs.fontFamily === 'serif' ? 'Lora Serif' : 'Plus Jakarta Sans'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updatePrefs({ fontSize: Math.max(15, prefs.fontSize - 1) })}
                className="min-h-[40px] px-3.5 rounded-xl hw-surface-subtle text-sm font-semibold cursor-pointer"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => updatePrefs({ fontSize: Math.min(28, prefs.fontSize + 1) })}
                className="min-h-[40px] px-3.5 rounded-xl hw-surface-subtle text-sm font-semibold cursor-pointer"
              >
                A+
              </button>
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ fontFamily: prefs.fontFamily === 'serif' ? 'sans' : 'serif' })
                }
                className="min-h-[40px] px-3.5 rounded-xl hw-surface-subtle text-xs font-semibold cursor-pointer"
              >
                {prefs.fontFamily === 'serif' ? 'Serif' : 'Sans'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t hw-border">
            <div>
              <p className="text-sm font-semibold">Daily Chapter Goal</p>
              <p className="text-xs hw-text-muted">Chapters per day for reading streak</p>
            </div>
            <div className="flex items-center gap-2 font-mono-num">
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ dailyGoalChapters: Math.max(1, prefs.dailyGoalChapters - 1) })
                }
                className="min-h-[40px] w-10 rounded-xl hw-surface-subtle font-semibold cursor-pointer"
              >
                −
              </button>
              <span className="w-8 text-center text-sm font-semibold">{prefs.dailyGoalChapters}</span>
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ dailyGoalChapters: Math.min(12, prefs.dailyGoalChapters + 1) })
                }
                className="min-h-[40px] w-10 rounded-xl hw-surface-subtle font-semibold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Random Verse Notifications & Widget Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider hw-text-muted px-1">
            Daily Verse & Reminders
          </h3>
          <div className="liquid-glass rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">Daily Verse Notification</p>
                <p className="text-xs hw-text-muted">Daily reminder at {prefs.dailyReminderTime}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.dailyVerseNotification}
                onClick={() =>
                  updatePrefs({ dailyVerseNotification: !prefs.dailyVerseNotification })
                }
                className={`w-12 h-7 rounded-full p-1 transition cursor-pointer ${
                  prefs.dailyVerseNotification ? 'bg-[var(--hw-accent)]' : 'hw-surface-subtle'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    prefs.dailyVerseNotification ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t hw-border">
              <div className="flex items-center gap-2">
                <Shuffle className="w-4 h-4 hw-text-muted shrink-0" />
                <div>
                  <p className="text-sm font-medium">Random daily Bible verse</p>
                  <p className="text-xs hw-text-muted">Surprise Scripture verse each day</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.randomDailyVerse}
                onClick={() => updatePrefs({ randomDailyVerse: !prefs.randomDailyVerse })}
                className={`w-12 h-7 rounded-full p-1 transition cursor-pointer shrink-0 ${
                  prefs.randomDailyVerse ? 'bg-[var(--hw-accent)]' : 'hw-surface-subtle'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    prefs.randomDailyVerse ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t hw-border">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Bell className="w-4 h-4 hw-text-muted" />
                <span>Reminder Time</span>
              </div>
              <input
                type="time"
                value={prefs.dailyReminderTime}
                onChange={(e) => updatePrefs({ dailyReminderTime: e.target.value })}
                className="rounded-xl px-3 py-1.5 text-sm hw-surface-subtle border hw-border font-mono-num outline-none"
              />
            </div>

            <div className="p-3 rounded-2xl hw-surface-subtle space-y-1">
              <div className="flex items-center justify-between text-xs hw-text-muted">
                <span className="font-semibold text-[var(--hw-text)]">HOLY WORD</span>
                <span className="font-mono-num">{prefs.dailyReminderTime}</span>
              </div>
              <p className="text-xs hw-text-muted truncate">
                {votd.reference} · {votdText}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void sendRandomVerseNotification(true)}
              className="w-full min-h-[42px] rounded-2xl hw-btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send random verse notification</span>
            </button>
          </div>
        </div>

        {/* Verse Widget Preview */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider hw-text-muted px-1">
            Verse Widget
          </h3>
          <div className="liquid-glass rounded-3xl p-5 space-y-4">
            <p className="text-sm font-semibold">Home Screen Preview</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl p-3.5 hw-surface-subtle border hw-border flex flex-col justify-between min-h-[124px]">
                <span className="text-[10px] uppercase tracking-wider hw-text-muted font-semibold">
                  {votd.reference}
                </span>
                <p className="font-scripture text-xs leading-relaxed line-clamp-3">“{votdText}”</p>
                <span className="text-[10px] hw-text-muted">HOLY WORD · 4×2</span>
              </div>

              <div className="rounded-2xl p-3.5 hw-surface-subtle border hw-border flex flex-col justify-between min-h-[124px]">
                <span className="text-[10px] uppercase tracking-wider hw-text-muted font-semibold">
                  {votd.reference}
                </span>
                <p className="font-scripture text-xs leading-relaxed line-clamp-3">“{votdText}”</p>
                <span className="text-[10px] hw-text-muted">Compact · 2×2</span>
              </div>
            </div>
            <p className="text-xs hw-text-muted">Shows today’s verse, refreshed every morning.</p>
          </div>
        </div>
      </section>

      {/* Offline Downloads Manager */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider hw-text-muted px-1">
          Offline Bible Downloads
        </h3>
        <div className="liquid-glass rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Auto-cache chapters as you read</p>
              <p className="text-xs hw-text-muted">Visited books are automatically stored in IndexedDB</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.autoCacheChapters}
              onClick={() => updatePrefs({ autoCacheChapters: !prefs.autoCacheChapters })}
              className={`w-12 h-7 rounded-full p-1 transition cursor-pointer ${
                prefs.autoCacheChapters ? 'bg-[var(--hw-accent)]' : 'hw-surface-subtle'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  prefs.autoCacheChapters ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {downloadProgress && (
            <div className="p-3.5 rounded-2xl hw-surface-subtle space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Downloading {downloadProgress.name}…</span>
                <span className="font-mono-num">
                  {downloadProgress.done} / {downloadProgress.total} books
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[var(--hw-gold)] transition-[width] duration-200"
                  style={{ width: `${(downloadProgress.done / downloadProgress.total) * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t hw-border">
            {(
              [
                { id: 'kjv', title: 'King James Version (KJV)', count: downloadedKjvCount },
                { id: 'bbe', title: 'Bible in Basic English (BBE)', count: downloadedBbeCount },
                { id: 'tgl', title: 'Tagalog · Banal na Bibliya (TGL)', count: downloadedTglCount },
              ] as Array<{ id: BibleTranslation; title: string; count: number }>
            ).map((tr) => {
              const complete = tr.count >= 66;
              return (
                <div key={tr.id} className="p-4 rounded-2xl hw-surface-subtle space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{tr.title}</p>
                      <p className="text-xs hw-text-muted font-mono-num mt-0.5">
                        {tr.count} / 66 books offline
                      </p>
                    </div>
                    {complete && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={complete || downloadingTranslation !== null}
                      onClick={() => void handleDownloadOffline(tr.id)}
                      className="flex-1 min-h-[40px] px-3 rounded-xl hw-btn-primary text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{complete ? 'Downloaded' : 'Download Offline'}</span>
                    </button>
                    {tr.count > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleClearOffline(tr.id)}
                        aria-label={`Clear ${tr.id} cache`}
                        className="min-h-[40px] px-3 rounded-xl liquid-glass text-xs font-medium hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Data Synchronization & Backup */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider hw-text-muted px-1">
          Data Sync & Local Backup
        </h3>
        <div className="liquid-glass rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs hw-text-muted max-w-md">
            Export your bookmarks, highlights, notes, collections, and prayers as a portable JSON file, or restore a previous backup.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleExportBackup()}
              className="min-h-[42px] px-4 rounded-2xl hw-btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={() => backupFileInputRef.current?.click()}
              className="min-h-[42px] px-4 rounded-2xl hw-surface-subtle text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON</span>
            </button>
            <input
              ref={backupFileInputRef}
              type="file"
              accept="application/json"
              onChange={(e) => void handleImportBackup(e)}
              className="hidden"
            />

            <button
              type="button"
              onClick={async () => {
                await clearReadingHistory();
                await refreshLibrary();
                showToast('Reading history cleared');
              }}
              className="min-h-[42px] px-4 rounded-2xl hw-surface-subtle text-xs font-semibold hover:text-red-500 cursor-pointer"
            >
              Clear History
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
