import React, { Component, lazy, Suspense, useCallback, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { AppId } from '../types';
import { isCompact, useViewport } from '../layout';

const Wallpaper3D = lazy(() => import('./wallpaper/Wallpaper3D'));

/**
 * Mountain ridges in flat colour, back to front. Each path is built from sine
 * waves whose periods divide 1440, so a ridge repeats seamlessly as it drifts.
 */
const RIDGES = [
  { color: '#6f6459', base: 330, waves: [[70, 1, 0.4], [26, 3, 1.1], [9, 7, 0]], seconds: 240 },
  { color: '#544c42', base: 430, waves: [[60, 2, 2.0], [22, 5, 0.3], [6, 11, 1]], seconds: 180 },
  { color: '#3a362d', base: 540, waves: [[55, 1, 3.6], [24, 4, 0.9], [7, 9, 2]], seconds: 130 },
  { color: '#23231d', base: 660, waves: [[48, 2, 5.1], [16, 5, 1.7]], seconds: 95 },
];

const ridgePath = (base: number, waves: number[][]) => {
  let d = 'M0 900';
  for (let x = 0; x <= 2880; x += 12) {
    const y = waves.reduce((sum, [amp, freq, phase]) => sum + amp * Math.sin((x / 1440) * freq * 2 * Math.PI + phase), base);
    d += `L${x} ${y.toFixed(1)}`;
  }
  return `${d}L2880 900Z`;
};

const PATHS = RIDGES.map((r) => ridgePath(r.base, r.waves));

/** Flat version: shown while the 3D scene loads, and kept if WebGL is unavailable. */
const FlatRidges: React.FC = () => (
  <>
    <div className="absolute left-[68%] top-[14%] w-[13vmin] h-[13vmin] rounded-full bg-[#ffe9c4]" />
    {RIDGES.map((r, i) => (
      <svg
        key={r.color}
        viewBox="0 0 2880 900"
        preserveAspectRatio="none"
        className="ridge"
        style={{ animationDuration: `${r.seconds}s` }}
      >
        <path d={PATHS[i]} fill={r.color} />
      </svg>
    ))}
  </>
);

/** Keeps the flat wallpaper if the 3D code fails to load. */
class QuietBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export const Wallpaper: React.FC = () => {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const still = !!useReducedMotion();
  const { vw, vh } = useViewport();
  const compact = isCompact(vw, vh);
  // Rest while a window hides the wallpaper, or while Skills needs the GPU for its own 3D scene
  const paused = useStore((s) =>
    Object.values(s.windows).some((w) => !w.isMinimized && (w.isMaximized || compact || w.id === AppId.SKILLS))
  );

  return (
    <div aria-hidden data-wallpaper={ready ? '3d' : 'flat'} className="absolute inset-0 -z-10 overflow-hidden bg-[#a8835f]">
      {!ready && <FlatRidges />}
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.8 }}>
        <QuietBoundary>
          <Suspense fallback={null}>
            <Wallpaper3D paused={paused} still={still} onReady={onReady} />
          </Suspense>
        </QuietBoundary>
      </motion.div>
    </div>
  );
};
