import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  MailWarning,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import {
  ADMIN_EMAIL,
  fetchAllUsersForAdmin,
  setUserModerationFlags,
} from '../services/cloudSync';
import type { UserProfileRecord } from '../types/holyWord';
import { BlueBadge } from './BlueBadge';

type AdminFilter = 'all' | 'google' | 'unverified' | 'badged' | 'banned';

export const AdminPanel: React.FC = () => {
  const { authUser, isAdmin, adminPanelOpen, setAdminPanelOpen, showToast } = useApp();

  const [users, setUsers] = useState<UserProfileRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<AdminFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchAllUsersForAdmin();
      setUsers(list);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (adminPanelOpen && isAdmin) {
      void loadUsers();
    }
  }, [adminPanelOpen, isAdmin, loadUsers]);

  const counts = useMemo(() => {
    return {
      all: users.length,
      google: users.filter((u) => u.authProvider === 'google').length,
      unverified: users.filter((u) => u.emailVerified === false).length,
      badged: users.filter((u) => Boolean(u.hasBlueBadge)).length,
      banned: users.filter((u) => Boolean(u.banned)).length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === 'google' && u.authProvider !== 'google') return false;
      if (filter === 'unverified' && u.emailVerified !== false) return false;
      if (filter === 'badged' && !u.hasBlueBadge) return false;
      if (filter === 'banned' && !u.banned) return false;

      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
      );
    });
  }, [users, filter, searchQuery]);

  const handleToggleBlueBadge = async (target: UserProfileRecord) => {
    const nextVal = !target.hasBlueBadge;
    setBusyUid(target.uid);
    try {
      await setUserModerationFlags(target.uid, { hasBlueBadge: nextVal });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, hasBlueBadge: nextVal } : u))
      );
      showToast(
        nextVal
          ? `Blue badge added to ${target.displayName}`
          : `Blue badge removed from ${target.displayName}`
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update badge');
    } finally {
      setBusyUid(null);
    }
  };

  const handleToggleBan = async (target: UserProfileRecord) => {
    const isSelf =
      target.uid === authUser?.uid ||
      (target.email || '').toLowerCase() === ADMIN_EMAIL;
    if (isSelf) {
      showToast('You cannot ban the primary admin account.');
      return;
    }

    const nextBanned = !target.banned;
    setBusyUid(target.uid);
    try {
      await setUserModerationFlags(target.uid, { banned: nextBanned });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, banned: nextBanned } : u))
      );
      showToast(
        nextBanned
          ? `${target.displayName} has been banned`
          : `${target.displayName} has been unbanned`
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update ban status');
    } finally {
      setBusyUid(null);
    }
  };

  if (!isAdmin) return null;

  return (
    <AnimatePresence>
      {adminPanelOpen && (
        <motion.div
          key="holy-word-admin-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50"
        >
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Admin Panel"
            className="liquid-glass-strong w-full max-w-4xl max-h-[90dvh] rounded-[32px] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <header className="px-5 sm:px-7 py-5 border-b hw-border flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl hw-btn-primary flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-scripture text-xl sm:text-2xl font-semibold tracking-tight">
                      Admin Panel
                    </h2>
                    <BlueBadge />
                  </div>
                  <p className="text-xs hw-text-muted truncate">
                    Signed in as {authUser?.email} · Manage Google & unverified accounts
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadUsers()}
                  disabled={loading}
                  className="min-h-[40px] px-3.5 rounded-2xl hw-surface-subtle text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAdminPanelOpen(false)}
                  aria-label="Close Admin Panel"
                  className="w-10 h-10 rounded-full hw-surface-subtle flex items-center justify-center hw-text-muted hover:text-[var(--hw-text)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Summary Metrics & Filter Tabs */}
            <div className="px-5 sm:px-7 pt-4 pb-3 border-b hw-border space-y-3 shrink-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl hw-surface-subtle px-3.5 py-2.5">
                  <p className="text-[11px] hw-text-muted">Total Accounts</p>
                  <p className="text-lg font-bold font-mono-num mt-0.5">{counts.all}</p>
                </div>
                <div className="rounded-2xl hw-surface-subtle px-3.5 py-2.5">
                  <p className="text-[11px] hw-text-muted">Google Sign-Ins</p>
                  <p className="text-lg font-bold font-mono-num mt-0.5">{counts.google}</p>
                </div>
                <div className="rounded-2xl hw-surface-subtle px-3.5 py-2.5">
                  <p className="text-[11px] hw-text-muted">Unverified Email</p>
                  <p className="text-lg font-bold font-mono-num mt-0.5">{counts.unverified}</p>
                </div>
                <div className="rounded-2xl hw-surface-subtle px-3.5 py-2.5">
                  <p className="text-[11px] hw-text-muted">Blue Badges · Banned</p>
                  <p className="text-lg font-bold font-mono-num mt-0.5">
                    {counts.badged} · {counts.banned}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: `All (${counts.all})` },
                      { id: 'google', label: `Google (${counts.google})` },
                      { id: 'unverified', label: `Unverified Email (${counts.unverified})` },
                      { id: 'badged', label: `Blue Badge (${counts.badged})` },
                      { id: 'banned', label: `Banned (${counts.banned})` },
                    ] as Array<{ id: AdminFilter; label: string }>
                  ).map((tab) => {
                    const active = filter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                          active
                            ? 'hw-btn-primary'
                            : 'hw-surface-subtle hw-text-muted hover:text-[var(--hw-text)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 rounded-2xl px-3 py-2 hw-surface-subtle border hw-border w-full sm:w-60">
                  <Search className="w-3.5 h-3.5 hw-text-muted shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name or email…"
                    className="bg-transparent text-xs outline-none w-full"
                  />
                </div>
              </div>
            </div>

            {/* Users List */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-4 space-y-2.5">
              {errorMsg && (
                <div className="rounded-2xl p-4 bg-red-500/10 border border-red-500/25 text-xs text-red-700 dark:text-red-300">
                  {errorMsg}
                </div>
              )}

              {loading && users.length === 0 ? (
                <div className="py-12 text-center text-xs hw-text-muted">
                  Loading registered users…
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Users className="w-8 h-8 hw-text-muted mx-auto opacity-60" />
                  <p className="text-sm font-medium">No accounts match this filter</p>
                  <p className="text-xs hw-text-muted">
                    Accounts appear automatically once users sign in with Google or register an email.
                  </p>
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const isBusy = busyUid === u.uid;
                  const isSelf =
                    u.uid === authUser?.uid ||
                    (u.email || '').toLowerCase() === ADMIN_EMAIL;

                  return (
                    <div
                      key={u.uid}
                      className={`liquid-glass rounded-2xl p-3.5 sm:p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                        u.banned ? 'opacity-80 border-red-500/30' : ''
                      }`}
                    >
                      {/* Left: Avatar + Name + Blue Badge + Email/Status */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-11 h-11 rounded-2xl hw-surface-subtle overflow-hidden flex items-center justify-center shrink-0 border hw-border">
                          {u.avatarDataUrl ? (
                            <img
                              src={u.avatarDataUrl}
                              alt={u.displayName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-5 h-5 hw-text-muted" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-semibold truncate max-w-[200px]">
                              {u.displayName}
                            </span>
                            {u.hasBlueBadge && <BlueBadge size="sm" />}
                            {u.banned && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-red-500/15 text-red-600 dark:text-red-400">
                                BANNED
                              </span>
                            )}
                          </div>

                          <p className="text-xs hw-text-muted truncate">
                            {u.email || u.uid}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] hw-text-muted">
                            <span className="inline-flex items-center gap-1 font-medium">
                              {u.authProvider === 'google' ? 'Google Account' : 'Email Account'}
                            </span>
                            <span>·</span>
                            {u.emailVerified ? (
                              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                                <CheckCircle2 className="w-3 h-3" />
                                Email Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                                <MailWarning className="w-3 h-3" />
                                Unverified Email
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Side: User Badge & User Ban Buttons */}
                      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleBlueBadge(u)}
                          className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                            u.hasBlueBadge
                              ? 'bg-[#0A84FF] text-white shadow-sm'
                              : 'hw-surface-subtle hover:opacity-85'
                          }`}
                        >
                          <BadgeCheck className="w-3.5 h-3.5" />
                          <span>{u.hasBlueBadge ? 'Badge On' : 'User Badge'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy || isSelf}
                          onClick={() => void handleToggleBan(u)}
                          title={isSelf ? 'Primary admin cannot be banned' : undefined}
                          className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap disabled:opacity-40 ${
                            u.banned
                              ? 'bg-red-600 text-white shadow-sm'
                              : 'hw-surface-subtle text-red-600 dark:text-red-400 hover:bg-red-500/12'
                          }`}
                        >
                          {u.banned ? (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Unban</span>
                            </>
                          ) : (
                            <>
                              <Ban className="w-3.5 h-3.5" />
                              <span>Ban User</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
