import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Desktop } from './components/Desktop';
import { BootScreen } from './components/BootScreen';
import { LoginScreen } from './components/LoginScreen';
import { Wallpaper } from './components/Wallpaper';
import { useStore } from './store/useStore';
import { AppId } from './types';

type SystemState = 'off' | 'boot' | 'login' | 'desktop';

const App: React.FC = () => {
  const [system, setSystem] = useState<SystemState>('boot');
  const openWindow = useStore((state) => state.openWindow);
  const closeAll = useStore((state) => state.closeAll);

  // Open About Me once the desktop has faded in
  useEffect(() => {
    if (system !== 'desktop') return;
    const timer = setTimeout(() => openWindow(AppId.ABOUT), 450);
    return () => clearTimeout(timer);
  }, [system, openWindow]);

  const goTo = useCallback((next: SystemState) => {
    closeAll();
    setSystem(next);
  }, [closeAll]);
  const showLogin = useCallback(() => goTo('login'), [goTo]);
  const showDesktop = useCallback(() => goTo('desktop'), [goTo]);
  const restart = useCallback(() => goTo('boot'), [goTo]);
  const shutDown = useCallback(() => goTo('off'), [goTo]);

  return (
    <MotionConfig reducedMotion="user">
      {/* `isolate` keeps the wallpaper's negative z-index inside this element */}
      <div className="relative isolate w-full h-dvh overflow-hidden select-none bg-black">
        <Wallpaper />

        <AnimatePresence>
          {system === 'off' && (
            <motion.button
              key="off"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={restart}
              className="fixed inset-0 z-[100] w-full bg-black text-sm text-white/40"
            >
              Click anywhere to power on
            </motion.button>
          )}

          {system === 'boot' && <BootScreen key="boot" onComplete={showLogin} />}

          {system === 'login' && (
            <LoginScreen key="login" onLogin={showDesktop} onRestart={restart} onShutDown={shutDown} />
          )}

          {system === 'desktop' && (
            <motion.div
              key="desktop"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="absolute inset-0"
            >
              <Desktop onLogOut={showLogin} onRestart={restart} onShutDown={shutDown} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};

export default App;
