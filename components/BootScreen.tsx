import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Avatar } from './Avatar';

const BOOT_MS = 1800;

export const BootScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  // Finishes on its own; any key or click skips it
  useEffect(() => {
    const timer = setTimeout(onComplete, BOOT_MS + 200);
    window.addEventListener('keydown', onComplete);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onComplete);
    };
  }, [onComplete]);

  return (
    <motion.div
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      onClick={onComplete}
      className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center gap-12"
    >
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
        <Avatar className="w-24 h-24 text-3xl" />
      </motion.div>
      <div role="progressbar" aria-label="Starting up" className="w-56 h-1.5 bg-white/15 rounded-full overflow-hidden">
        <motion.div
          className="h-full w-full bg-white rounded-full origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: [0, 0.35, 0.5, 1] }}
          transition={{ duration: BOOT_MS / 1000, times: [0, 0.35, 0.6, 1], ease: 'easeInOut' }}
        />
      </div>
    </motion.div>
  );
};
