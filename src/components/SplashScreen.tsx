import React from 'react';
import { BookOpen } from 'lucide-react';
import { motion } from 'motion/react';

export const SplashScreen: React.FC = () => {
  return (
    <motion.div
      key="holy-word-splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden select-none"
      style={{
        backgroundColor: 'var(--hw-bg)',
        backgroundImage:
          'var(--hw-bg-gradient-1), var(--hw-bg-gradient-2), var(--hw-bg-gradient-3)',
      }}
    >
      {/* Static lightweight radial highlight (no GPU blur filter) */}
      <div
        className="absolute w-80 h-80 rounded-full pointer-events-none opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(196, 155, 86, 0.28) 0%, rgba(255,255,255,0.05) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="liquid-glass-strong w-24 h-24 rounded-[28px] flex items-center justify-center mb-6"
        >
          <div className="w-14 h-14 rounded-2xl hw-btn-primary flex items-center justify-center">
            <BookOpen className="w-7 h-7" strokeWidth={1.9} />
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="font-scripture text-3xl sm:text-4xl font-semibold tracking-tight"
        >
          HOLY WORD
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="text-sm hw-text-muted mt-2 tracking-wide"
        >
          God’s Word. Anytime. Anywhere.
        </motion.p>

        <div className="mt-8 w-28 h-1 rounded-full overflow-hidden hw-surface-subtle">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full origin-left"
            style={{ backgroundColor: 'var(--hw-gold)' }}
          />
        </div>
      </div>
    </motion.div>
  );
};
