import React, { useRef } from 'react';
import { motion, useAnimationControls, useMotionValue, useTransform, useSpring, MotionValue } from 'framer-motion';
import { APP_CONFIG } from '../constants';
import { useStore } from '../store/useStore';
import { isCompact, isShort, useViewport } from '../layout';

export const Dock: React.FC = () => {
  const mouseX = useMotionValue(Infinity);
  const { vw, vh } = useViewport();
  // Shrink icons on phones so all of them fit: 32px padding/margins plus 6px gaps
  const base = isCompact(vw, vh) ? Math.min(isShort(vh) ? 34 : 40, (vw - 48) / APP_CONFIG.length - 6) : 44;

  return (
    <nav aria-label="Dock" className="absolute bottom-3 short:bottom-1.5 inset-x-0 z-40 flex justify-center pointer-events-none">
      <div
        // Magnify for a mouse only: a tap would leave the icon stuck at full size
        onPointerMove={(e) => e.pointerType === 'mouse' && mouseX.set(e.clientX)}
        onPointerLeave={() => mouseX.set(Infinity)}
        className="pointer-events-auto flex h-16 short:h-12.5 items-end gap-1.5 md:gap-2 rounded-2xl border border-white/15 bg-white/10 px-2.5 md:px-3 pb-2.5 short:pb-2 backdrop-blur-xl shadow-2xl"
      >
        {APP_CONFIG.map((app) => (
          <DockIcon key={app.id} app={app} mouseX={mouseX} base={base} />
        ))}
      </div>
    </nav>
  );
};

const DockIcon: React.FC<{ app: typeof APP_CONFIG[0]; mouseX: MotionValue<number>; base: number }> = ({ app, mouseX, base }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const openWindow = useStore((s) => s.openWindow);
  const isRunning = useStore((s) => !!s.windows[app.id]);
  const bounce = useAnimationControls();

  const size = useSpring(
    useTransform(mouseX, (x) => {
      const bounds = ref.current?.getBoundingClientRect();
      if (!bounds || !Number.isFinite(x)) return base;
      const distance = Math.abs(x - bounds.x - bounds.width / 2);
      // Cosine falloff: no visible kink where magnification starts
      return distance > 140 ? base : base + 28 * (0.5 + 0.5 * Math.cos((Math.PI * distance) / 140));
    }),
    { mass: 0.1, stiffness: 220, damping: 18 }
  );

  const handleClick = () => {
    if (!isRunning) bounce.start({ y: [0, -18, 0, -7, 0], transition: { duration: 0.6, ease: 'easeOut' } });
    openWindow(app.id);
  };

  return (
    <motion.button
      ref={ref}
      data-dock={app.id}
      aria-label={app.title}
      style={{ width: size, height: size }}
      animate={bounce}
      onClick={handleClick}
      className="relative group shrink-0"
    >
      <span className={`h-full w-full rounded-[24%] ${app.color} flex items-center justify-center shadow-lg border border-white/15`}>
        <app.icon className="text-white w-1/2 h-1/2" />
      </span>
      {isRunning && <span className="absolute -bottom-1.5 short:-bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full" />}
      <span className="absolute -top-9 left-1/2 -translate-x-1/2 bg-gray-900/90 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-white/10">
        {app.title}
      </span>
    </motion.button>
  );
};
