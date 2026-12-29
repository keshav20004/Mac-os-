import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Power, RotateCcw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PROFILE } from '../constants';
import { Avatar } from './Avatar';

interface LoginProps {
  onLogin: () => void;
  onRestart: () => void;
  onShutDown: () => void;
}

export const LoginScreen: React.FC<LoginProps> = ({ onLogin, onRestart, onShutDown }) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(onLogin, 500);
    return () => clearTimeout(timer);
  }, [isLoading, onLogin]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/50 text-white"
    >
      <motion.form
        initial={{ y: 16 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        onSubmit={(e) => { e.preventDefault(); setIsLoading(true); }}
        className="flex flex-col items-center gap-5 short:gap-3 -mt-12 short:-mt-10"
      >
        <Avatar className="w-32 h-32 text-4xl short:w-16 short:h-16 short:text-xl" />
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-wide">{PROFILE.name}</h1>
          <p className="mt-1 text-sm text-white/70">{PROFILE.role} | {PROFILE.tagline}</p>
        </div>

        <div className="relative w-60">
          <input
            type="password"
            aria-label="Password (optional)"
            placeholder="Password optional"
            autoComplete="off"
            autoFocus
            className="w-full px-10 py-2 rounded-full bg-black/60 border border-white/30 text-sm text-center placeholder-white/75 outline-none focus:bg-black/70 focus:border-white/60 transition-colors"
          />
          <button
            type="submit"
            aria-label="Log in"
            disabled={isLoading}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center bg-white/30 hover:bg-white/50 transition-colors"
          >
            {isLoading
              ? <span className="w-3 h-3 border-2 border-white/80 border-t-transparent rounded-full animate-spin" />
              : <ArrowRight size={14} />}
          </button>
        </div>

        <p className="text-xs text-white/70">Press Enter or click the arrow to log in</p>
      </motion.form>

      <div className="absolute bottom-10 short:bottom-3 flex gap-8">
        <PowerButton icon={Power} label="Shut Down" onClick={onShutDown} />
        <PowerButton icon={RotateCcw} label="Restart" onClick={onRestart} />
      </div>
    </motion.div>
  );
};

const PowerButton: React.FC<{ icon: LucideIcon; label: string; onClick: () => void }> = ({ icon: Icon, label, onClick }) => (
  <button onClick={onClick} className="flex flex-col short:flex-row items-center gap-2 text-white/70 hover:text-white transition-colors group">
    <span className="w-10 h-10 short:w-8 short:h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10 group-hover:bg-white/20 transition-colors">
      <Icon size={18} />
    </span>
    <span className="text-xs font-medium">{label}</span>
  </button>
);
