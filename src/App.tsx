import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Ban, Bell, BookOpen, LogOut, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AuthScreen } from './components/AuthScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeDashboard } from './components/HomeDashboard';
import { DesktopSidebar, MobileBottomDock } from './components/NavigationShell';
import { SplashScreen } from './components/SplashScreen';
import { AppProvider, useApp } from './context/AppContext';

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const BibleReader = lazy(() =>
  import('./components/BibleReader').then((m) => ({ default: m.BibleReader }))
);
const TopicsView = lazy(() =>
  import('./components/TopicsView').then((m) => ({ default: m.TopicsView }))
);
const BookmarksLibrary = lazy(() =>
  import('./components/BookmarksLibrary').then((m) => ({ default: m.BookmarksLibrary }))
);
const ProfileSettings = lazy(() =>
  import('./components/ProfileSettings').then((m) => ({ default: m.ProfileSettings }))
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal }))
);
const DevotionalPrayerModal = lazy(() =>
  import('./components/DevotionalPrayerModal').then((m) => ({ default: m.DevotionalPrayerModal }))
);

const GUEST_DISMISSED_KEY = 'holy-word-guest-entered-v1';

const ViewFallback: React.FC = () => (
  <div className="py-16 flex justify-center">
    <div className="liquid-glass rounded-full px-5 py-2.5 text-xs font-medium hw-text-muted">
      Loading…
    </div>
  </div>
);

const MainShell: React.FC = () => {
  const {
    activeTab,
    toast,
    authReady,
    authUser,
    isBannedAccount,
    signOutAccount,
    authModalOpen,
    setAuthModalOpen,
    activeVerseBanner,
    dismissVerseBanner,
    openReader,
  } = useApp();

  const [splashDone, setSplashDone] = useState(false);
  const [guestEntered, setGuestEntered] = useState<boolean>(() => {
    try {
      return localStorage.getItem(GUEST_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSplashDone(true);
    }, 950);
    return () => window.clearTimeout(timer);
  }, []);

  const showInitialAuth = splashDone && authReady && !authUser && !guestEntered;
  const showAuthOverlay = showInitialAuth || authModalOpen;

  const handleDismissAuth = () => {
    try {
      localStorage.setItem(GUEST_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage failures
    }
    setGuestEntered(true);
    setAuthModalOpen(false);
  };

  return (
    <div className="min-h-dvh flex">
      <DesktopSidebar />

      <main className="flex-1 min-w-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <Suspense fallback={<ViewFallback />}>
            {activeTab === 'home' && <HomeDashboard />}
            {activeTab === 'bible' && <BibleReader />}
            {activeTab === 'topics' && <TopicsView />}
            {activeTab === 'bookmarks' && <BookmarksLibrary />}
            {activeTab === 'profile' && <ProfileSettings />}
          </Suspense>
        </motion.div>
      </main>

      <MobileBottomDock />

      <Suspense fallback={null}>
        <SearchModal />
        <DevotionalPrayerModal />
        <AdminPanel />
      </Suspense>

      {isBannedAccount && authUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/55">
          <div className="liquid-glass-strong max-w-md w-full rounded-[32px] p-7 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center mx-auto">
              <Ban className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-scripture text-2xl font-semibold">Account Suspended</h2>
              <p className="text-xs hw-text-muted leading-relaxed">
                This account ({authUser.email || authUser.uid}) has been suspended by an administrator.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOutAccount()}
              className="min-h-[44px] px-5 rounded-2xl hw-btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* iOS 26 Liquid Glass Floating Daily Random Verse Notification */}
      <AnimatePresence>
        {activeVerseBanner && !showAuthOverlay && splashDone && (
          <motion.div
            key={activeVerseBanner.id}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,440px)]"
          >
            <div className="liquid-glass-strong rounded-3xl p-4 shadow-2xl flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl hw-btn-primary flex items-center justify-center shrink-0 mt-0.5">
                <Bell className="w-4 h-4" />
              </div>
              <button
                type="button"
                onClick={() => {
                  openReader(
                    activeVerseBanner.abbrev,
                    activeVerseBanner.chapter,
                    activeVerseBanner.verse
                  );
                  dismissVerseBanner();
                }}
                className="flex-1 min-w-0 text-left cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider hw-text-muted">
                    Daily Verse · {activeVerseBanner.reference}
                  </span>
                  <span className="text-[11px] hw-text-muted font-mono-num">
                    {activeVerseBanner.sentAt}
                  </span>
                </div>
                <p className="font-scripture text-sm leading-snug mt-1 line-clamp-2">
                  “{activeVerseBanner.text}”
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold mt-1.5" style={{ color: 'var(--hw-gold)' }}>
                  <BookOpen className="w-3 h-3" />
                  Tap to read chapter ({activeVerseBanner.translation.toUpperCase()})
                </span>
              </button>
              <button
                type="button"
                onClick={dismissVerseBanner}
                aria-label="Dismiss notification"
                className="w-8 h-8 rounded-full hw-surface-subtle flex items-center justify-center hw-text-muted hover:text-[var(--hw-text)] shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Liquid Glass Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          >
            <div className="liquid-glass-strong rounded-full px-5 py-2.5 text-xs font-semibold shadow-lg whitespace-nowrap">
              {toast.message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login / Register Liquid Glass Overlay */}
      <AnimatePresence>
        {showAuthOverlay && (
          <AuthScreen canDismiss onDismiss={handleDismissAuth} />
        )}
      </AnimatePresence>

      {/* App Startup Splash Screen */}
      <AnimatePresence>
        {!splashDone && <SplashScreen />}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <MainShell />
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
