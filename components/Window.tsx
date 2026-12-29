import React, { useEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { X, Minus, Maximize2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useStore } from '../store/useStore';
import { WindowState } from '../types';
import { dockSpace, isCompact as isCompactScreen, MENU_BAR_HEIGHT, useViewport } from '../layout';

const MIN_WIDTH = 380;
const MIN_HEIGHT = 280;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max));

/** Follows the pointer until release, reporting the total offset. */
const trackPointer = (
  e: React.PointerEvent<HTMLElement>,
  onMove: (dx: number, dy: number) => void,
  onEnd: () => void
) => {
  if (e.button !== 0) return;
  const target = e.currentTarget;
  const { clientX, clientY, pointerId } = e;
  target.setPointerCapture(pointerId);
  const move = (ev: PointerEvent) => onMove(ev.clientX - clientX, ev.clientY - clientY);
  const end = () => {
    target.removeEventListener('pointermove', move);
    target.removeEventListener('pointerup', end);
    target.removeEventListener('pointercancel', end);
    onEnd();
  };
  target.addEventListener('pointermove', move);
  target.addEventListener('pointerup', end);
  target.addEventListener('pointercancel', end);
};

export const Window: React.FC<{ window: WindowState; children: React.ReactNode }> = ({ window: win, children }) => {
  const { focusWindow, closeWindow, minimizeWindow, maximizeWindow, updateWindow } = useStore();
  const isActive = useStore((s) => s.activeWindowId === win.id);
  const reducedMotion = useReducedMotion();
  const { vw, vh } = useViewport();

  const isCompact = isCompactScreen(vw, vh);
  const isFull = isCompact || win.isMaximized;

  const clampX = (x: number, w: number) => clamp(x, 120 - w, vw - 120);
  const clampY = (y: number) => clamp(y, MENU_BAR_HEIGHT, vh - dockSpace(vh) - 40);

  // Where the window belongs when it is not minimized
  const width = isFull ? vw : Math.min(win.size.width, vw);
  const height = isFull ? vh - MENU_BAR_HEIGHT - dockSpace(vh) : Math.min(win.size.height, vh - MENU_BAR_HEIGHT);
  const left = isFull ? 0 : clampX(win.position.x, width);
  const top = isFull ? MENU_BAR_HEIGHT : clampY(win.position.y);

  // Position and size live in motion values only, so dragging, maximizing and
  // minimizing can never disagree about where the window is.
  const x = useMotionValue(left);
  const y = useMotionValue(top);
  const w = useMotionValue(width);
  const h = useMotionValue(height);
  const mounted = useRef(false);

  useEffect(() => {
    let target = [left, top, width, height];
    if (win.isMinimized) {
      // Shrink into this app's dock icon
      const icon = document.querySelector(`[data-dock="${win.id}"]`)?.getBoundingClientRect();
      const cx = icon ? icon.x + icon.width / 2 : vw / 2;
      target = [cx - width / 2, vh - dockSpace(vh) / 2 - height / 2, width, height];
    }
    const duration = mounted.current && !reducedMotion ? 0.35 : 0;
    mounted.current = true;
    const running = [x, y, w, h].map((value, i) => animate(value, target[i], { duration, ease: EASE }));
    return () => running.forEach((a) => a.stop());
  }, [left, top, width, height, win.isMinimized, win.id, vw, vh, reducedMotion, x, y, w, h]);

  const startDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (isFull) return;
    const [x0, y0] = [x.get(), y.get()];
    trackPointer(
      e,
      (dx, dy) => { x.set(clampX(x0 + dx, w.get())); y.set(clampY(y0 + dy)); },
      () => updateWindow(win.id, { position: { x: x.get(), y: y.get() } })
    );
  };

  const startResize = (e: React.PointerEvent<HTMLElement>) => {
    const [w0, h0] = [w.get(), h.get()];
    trackPointer(
      e,
      (dx, dy) => {
        w.set(clamp(w0 + dx, MIN_WIDTH, vw));
        h.set(clamp(h0 + dy, MIN_HEIGHT, vh - MENU_BAR_HEIGHT));
      },
      () => updateWindow(win.id, { size: { width: w.get(), height: h.get() } })
    );
  };

  return (
    <motion.section
      role="dialog"
      aria-label={win.title}
      data-window={win.id}
      inert={win.isMinimized}
      initial={{ scale: 0.92, opacity: 0 }}
      animate={win.isMinimized ? { scale: 0.06, opacity: 0 } : { scale: 1, opacity: 1 }}
      exit={{ scale: 0.92, opacity: 0, transition: { duration: 0.16, ease: 'easeIn' } }}
      transition={{ duration: 0.35, ease: EASE }}
      style={{ x, y, width: w, height: h, zIndex: win.zIndex }}
      onPointerDownCapture={() => { if (!isActive) focusWindow(win.id); }}
      className={`absolute top-0 left-0 flex flex-col overflow-hidden bg-[#1c2023] text-white shadow-2xl ${
        win.isMinimized ? 'pointer-events-none' : 'pointer-events-auto'
      } ${isFull ? '' : 'rounded-xl border border-white/15'}`}
    >
      {/* Title bar */}
      <div
        data-titlebar
        className={`h-10 shrink-0 bg-white/5 border-b border-white/10 grid grid-cols-[1fr_auto_1fr] items-center px-4 touch-none ${
          isFull ? '' : 'cursor-grab active:cursor-grabbing'
        }`}
        onPointerDown={startDrag}
        onDoubleClick={() => !isCompact && maximizeWindow(win.id)}
      >
        <div
          className="flex items-center group w-fit -ml-1.5"
          // Keep button presses from starting a drag or zooming the window
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <TrafficLight label="Close" icon={X} color={isActive ? 'bg-red-500' : 'bg-white/20 group-hover:bg-red-500'} onClick={() => closeWindow(win.id)} />
          <TrafficLight label="Minimize" icon={Minus} color={isActive ? 'bg-yellow-500' : 'bg-white/20 group-hover:bg-yellow-500'} onClick={() => minimizeWindow(win.id)} />
          {!isCompact && (
            <TrafficLight label="Zoom" icon={Maximize2} color={isActive ? 'bg-green-500' : 'bg-white/20 group-hover:bg-green-500'} onClick={() => maximizeWindow(win.id)} />
          )}
        </div>
        <h2 className={`text-sm font-medium transition-colors ${isActive ? 'text-white/85' : 'text-white/45'}`}>{win.title}</h2>
      </div>

      {/* Content. Apps lay out against the window (@container), not the browser. */}
      <div className="@container flex-1 min-h-0 overflow-hidden relative select-text">{children}</div>

      {!isFull && (
        <div
          data-resize
          onPointerDown={startResize}
          className="absolute bottom-0 right-0 z-20 w-4 h-4 cursor-nwse-resize touch-none"
        />
      )}
    </motion.section>
  );
};

const TrafficLight: React.FC<{ label: string; icon: LucideIcon; color: string; onClick: () => void }> = ({ label, icon: Icon, color, onClick }) => (
  // The padding makes the hit area larger than the 12px dot
  <button aria-label={label} onClick={onClick} className="p-1.5">
    <span className={`w-3 h-3 rounded-full flex items-center justify-center transition-colors text-transparent group-hover:text-black/60 ${color}`}>
      <Icon size={8} strokeWidth={3} />
    </span>
  </button>
);
