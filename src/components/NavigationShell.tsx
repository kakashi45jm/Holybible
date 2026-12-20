import React from 'react';
import {
  Bookmark,
  BookOpen,
  HeartHandshake,
  Home,
  Search,
  Shield,
  Tag,
  User,
  WifiOff,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import type { AppTab } from '../types/holyWord';
import { PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'bible', label: 'Bible', icon: BookOpen },
  { id: 'topics', label: 'Topics', icon: Tag },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
  { id: 'profile', label: 'Profile', icon: User },
];

export const DesktopSidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    isOnline,
    setSearchModalOpen,
    setDevotionalOpen,
    prefs,
    authUser,
    userProfile,
    isAdmin,
    setAdminPanelOpen,
  } = useApp();

  if (prefs.readingMode && activeTab === 'bible') {
    return null;
  }

  const avatarSrc = userProfile?.avatarDataUrl || prefs.avatarDataUrl || authUser?.photoURL || '';

  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between p-4 sticky top-0 h-dvh">
      <div className="liquid-glass rounded-3xl p-4 flex flex-col gap-5 h-full">
        <div>
          <div className="px-2 pt-1 pb-3 border-b hw-border">
            <h1 className="font-scripture text-xl font-semibold tracking-tight">HOLY WORD</h1>
            <p className="text-xs hw-text-muted mt-0.5">God's Word. Anytime. Anywhere.</p>
          </div>

          <nav aria-label="Primary Navigation" className="mt-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-3 px-3.5 min-h-[44px] rounded-2xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[var(--hw-accent-fg)]'
                      : 'text-[var(--hw-text-muted)] hover:text-[var(--hw-text)] hover:bg-[var(--hw-surface-subtle)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      style={{ willChange: 'transform' }}
                      className="absolute inset-0 rounded-2xl bg-[var(--hw-accent)] -z-0"
                    />
                  )}
                  {item.id === 'profile' && avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={prefs.guestName}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover relative z-10 shrink-0 border border-white/40"
                    />
                  ) : (
                    <Icon className="w-4 h-4 relative z-10 shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-5 pt-4 border-t hw-border flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="flex items-center gap-3 px-3.5 min-h-[44px] rounded-2xl text-sm font-medium hw-text-muted hover:text-[var(--hw-text)] hover:bg-[var(--hw-surface-subtle)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>Search Scripture</span>
            </button>
            <button
              type="button"
              onClick={() => setDevotionalOpen(true)}
              className="flex items-center gap-3 px-3.5 min-h-[44px] rounded-2xl text-sm font-medium hw-text-muted hover:text-[var(--hw-text)] hover:bg-[var(--hw-surface-subtle)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>Devotional & Prayer</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setAdminPanelOpen(true)}
                className="flex items-center gap-3 px-3.5 min-h-[44px] rounded-2xl text-sm font-semibold text-[#0A84FF] hover:bg-[var(--hw-surface-subtle)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 pt-3 border-t hw-border">
          {!isOnline && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-2xl hw-surface-subtle text-xs hw-text-muted">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>Offline Mode Active</span>
            </div>
          )}
          <PWAInstallButton />
        </div>
      </div>
    </aside>
  );
};

export const MobileBottomDock: React.FC = () => {
  const { activeTab, setActiveTab, prefs, authUser, userProfile } = useApp();

  if (prefs.readingMode && activeTab === 'bible') {
    return null;
  }

  const avatarSrc = userProfile?.avatarDataUrl || prefs.avatarDataUrl || authUser?.photoURL || '';

  return (
    <div className="lg:hidden fixed bottom-3 left-4 right-4 z-40 pointer-events-none">
      <nav
        aria-label="Mobile Bottom Navigation"
        className="pointer-events-auto liquid-dock mx-auto max-w-md rounded-full px-2 py-1.5 grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-label={item.label}
              className="relative flex flex-col items-center justify-center min-h-[48px] rounded-full cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-tab-lens"
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0.5 rounded-full shadow-sm"
                  style={{
                    background: 'var(--hw-dock-active)',
                    border: '1px solid var(--hw-border)',
                    willChange: 'transform',
                  }}
                />
              )}
              {item.id === 'profile' && avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={prefs.guestName}
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-5 h-5 rounded-full object-cover border border-black/15"
                />
              ) : (
                <Icon
                  className={`relative z-10 w-[19px] h-[19px] transition-transform duration-150 ${
                    isActive ? 'scale-105 text-[var(--hw-text)]' : 'text-[var(--hw-text-muted)]'
                  }`}
                  strokeWidth={isActive ? 2.2 : 1.75}
                />
              )}
              <span
                className={`relative z-10 text-[10px] leading-none mt-1 font-medium tracking-tight whitespace-nowrap ${
                  isActive ? 'text-[var(--hw-text)]' : 'text-[var(--hw-text-muted)]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
