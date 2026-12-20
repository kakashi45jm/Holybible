import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { compressAvatarFile } from '../services/cloudSync';

interface AuthScreenProps {
  canDismiss?: boolean;
  onDismiss: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ canDismiss = true, onDismiss }) => {
  const { signInWithEmail, registerWithEmail, signInWithGoogle, showToast } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const dataUrl = await compressAvatarFile(file);
      setAvatarPreview(dataUrl);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await registerWithEmail({
          email: email.trim(),
          password,
          displayName: displayName.trim() || email.split('@')[0] || 'Friend',
          avatarDataUrl: avatarPreview || undefined,
        });
        showToast('Account created and synced permanently');
      } else {
        await signInWithEmail(email.trim(), password);
        showToast('Welcome back');
      }
      onDismiss();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      showToast('Signed in with Google');
      onDismiss();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      key="holy-word-auth"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      style={{
        backgroundColor: 'var(--hw-bg)',
        backgroundImage:
          'var(--hw-bg-gradient-1), var(--hw-bg-gradient-2), var(--hw-bg-gradient-3)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="liquid-glass-strong relative w-full max-w-md rounded-[32px] p-6 sm:p-8 space-y-5 my-auto"
      >
        {canDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close sign in"
            className="absolute top-5 right-5 w-10 h-10 rounded-full hw-surface-subtle flex items-center justify-center hw-text-muted hover:text-[var(--hw-text)] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2 pt-1">
          <div className="w-12 h-12 rounded-2xl hw-btn-primary flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="font-scripture text-2xl font-semibold tracking-tight">
            {mode === 'login' ? 'Welcome to HOLY WORD' : 'Create Your Account'}
          </h1>
          <p className="text-xs hw-text-muted max-w-xs leading-relaxed">
            {mode === 'login'
              ? 'Sign in to restore your saved profile photo, bookmarks, highlights, notes, and prayers.'
              : 'Your account, profile photo, and Bible notes are saved permanently in the cloud.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="p-1 rounded-2xl hw-surface-subtle grid grid-cols-2 relative">
          {(['login', 'register'] as const).map((tab) => {
            const active = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setErrorMsg(null);
                }}
                className={`relative min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer z-10 ${
                  active ? 'text-[var(--hw-text)]' : 'hw-text-muted'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-xl shadow-sm -z-10"
                    style={{
                      background: 'var(--hw-dock-active)',
                      border: '1px solid var(--hw-border)',
                      willChange: 'transform',
                    }}
                  />
                )}
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            );
          })}
        </div>

        {/* Form */}
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <AnimatePresence initial={false} mode="popLayout">
            {mode === 'register' && (
              <motion.div
                key="register-extras"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3.5"
              >
                {/* Avatar picker */}
                <div className="flex items-center gap-3.5 pt-1">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="relative w-16 h-16 rounded-2xl hw-surface-subtle border hw-border overflow-hidden flex items-center justify-center shrink-0 group cursor-pointer"
                  >
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-6 h-6 hw-text-muted" />
                    )}
                    <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Camera className="w-4 h-4" />
                    </span>
                  </button>
                  <div className="text-left min-w-0">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="text-xs font-semibold hover:underline cursor-pointer"
                    >
                      {avatarPreview ? 'Change profile photo' : 'Upload profile photo (optional)'}
                    </button>
                    <p className="text-[11px] hw-text-muted mt-0.5">
                      Saved permanently with your account
                    </p>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoPick(e)}
                    className="hidden"
                  />
                </div>

                {/* Display Name */}
                <label className="block space-y-1">
                  <span className="text-xs font-medium hw-text-muted">Full Name</span>
                  <div className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 hw-surface-subtle border hw-border">
                    <User className="w-4 h-4 hw-text-muted shrink-0" />
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g., Maria Santos"
                      maxLength={60}
                      className="w-full bg-transparent text-sm outline-none"
                    />
                  </div>
                </label>
              </motion.div>
            )}
          </AnimatePresence>

          <label className="block space-y-1">
            <span className="text-xs font-medium hw-text-muted">Email</span>
            <div className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 hw-surface-subtle border hw-border">
              <Mail className="w-4 h-4 hw-text-muted shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium hw-text-muted">Password</span>
            <div className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 hw-surface-subtle border hw-border">
              <Lock className="w-4 h-4 hw-text-muted shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                className="w-full bg-transparent text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="hw-text-muted hover:text-[var(--hw-text)] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {errorMsg && (
            <div className="rounded-2xl px-3.5 py-2.5 text-xs bg-red-500/12 border border-red-500/25 text-red-700 dark:text-red-300 leading-relaxed">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[46px] rounded-2xl hw-btn-primary text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <span>
              {loading
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Permanent Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center gap-3 text-[11px] hw-text-muted">
          <span className="h-px flex-1 bg-[var(--hw-border)]" />
          <span>or</span>
          <span className="h-px flex-1 bg-[var(--hw-border)]" />
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGoogle()}
            className="w-full min-h-[44px] rounded-2xl liquid-glass text-sm font-semibold flex items-center justify-center gap-2.5 hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onDismiss}
            className="w-full min-h-[40px] rounded-2xl text-xs font-medium hw-text-muted hover:text-[var(--hw-text)] transition cursor-pointer"
          >
            Continue as Guest without an account
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
