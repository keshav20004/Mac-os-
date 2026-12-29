import React, { Component, Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls, Stars } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { SKILL_GROUPS } from '../../constants';
import { useStore } from '../../store/useStore';
import { AppId } from '../../types';
import { isCompact } from '../../layout';

const RADIUS = 20;
const CAMERA_DISTANCE = 42;

const Word: React.FC<{ text: string; color: string; position: THREE.Vector3 }> = ({ text, color, position }) => {
  const ref = useRef<HTMLDivElement>(null);

  // Fade labels on the far side so the ones in front stay readable
  useFrame(({ camera }) => {
    if (!ref.current) return;
    const facing = position.dot(camera.position) / (RADIUS * camera.position.length()); // -1 back, 1 front
    ref.current.style.opacity = String(0.12 + 0.88 * THREE.MathUtils.smoothstep(facing, -0.5, 0.6));
  });

  return (
    <Html position={position} center distanceFactor={34} zIndexRange={[10, 0]} pointerEvents="none">
      <div
        ref={ref}
        className="whitespace-nowrap select-none px-3 py-1 rounded-full border bg-slate-900 text-sm font-semibold"
        style={{ color, borderColor: `${color}80` }}
      >
        {text}
      </div>
    </Html>
  );
};

const Cloud: React.FC = () => {
  const words = useMemo(() => {
    const all = SKILL_GROUPS.flatMap((g) => g.skills.map((text) => ({ text, color: g.color })));
    // Even spacing on a sphere (Fibonacci lattice)
    return all.map((word, i) => ({
      ...word,
      position: new THREE.Vector3().setFromSphericalCoords(
        RADIUS,
        Math.acos(1 - (2 * (i + 0.5)) / all.length),
        Math.PI * (1 + Math.sqrt(5)) * i
      ),
    }));
  }, []);

  return (
    <>
      {words.map((w) => <Word key={w.text} {...w} />)}
      <mesh>
        <icosahedronGeometry args={[5, 1]} />
        <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.35} />
      </mesh>
    </>
  );
};

/** Shows the list instead if WebGL is unavailable. */
class CanvasBoundary extends Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const SkillList: React.FC = () => (
  <div className="h-full overflow-y-auto p-6 pt-20 space-y-7">
    {SKILL_GROUPS.map((g) => (
      <section key={g.name}>
        <h3 className="font-semibold mb-3" style={{ color: g.color }}>{g.name}</h3>
        <ul className="flex flex-wrap gap-2">
          {g.skills.map((s) => <li key={s} className="px-3 py-1 rounded-full bg-white/10 text-sm">{s}</li>)}
        </ul>
      </section>
    ))}
  </div>
);

const SkillsApp: React.FC = () => {
  const [view, setView] = useState<'3D' | 'List'>(isCompact(window.innerWidth, window.innerHeight) ? 'List' : '3D');
  const reducedMotion = useReducedMotion();
  const isMinimized = useStore((s) => s.windows[AppId.SKILLS]?.isMinimized);

  return (
    <div className="h-full bg-[#020617] relative">
      {view === 'List' ? <SkillList /> : (
        <CanvasBoundary fallback={<SkillList />}>
          <Canvas
            camera={{ position: [0, 8, CAMERA_DISTANCE], fov: 60 }}
            dpr={[1, 2]}
            frameloop={isMinimized ? 'never' : 'always'}
          >
            <Suspense fallback={null}>
              <Stars radius={100} depth={50} count={1500} factor={4} saturation={0} fade speed={reducedMotion ? 0 : 1} />
              <Cloud />
              <OrbitControls enablePan={false} autoRotate={!reducedMotion} autoRotateSpeed={0.8} minDistance={28} maxDistance={70} />
            </Suspense>
          </Canvas>
          <ul className="absolute bottom-4 left-4 z-20 space-y-1 text-xs text-gray-300 pointer-events-none">
            {SKILL_GROUPS.map((g) => (
              <li key={g.name} className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: g.color }} />{g.name}</li>
            ))}
          </ul>
          <p className="hidden @lg:block absolute bottom-4 right-6 z-20 text-xs text-gray-400 pointer-events-none">Drag to rotate, scroll to zoom</p>
        </CanvasBoundary>
      )}

      <div className="absolute top-4 right-4 z-20 flex p-1 rounded-lg bg-slate-800 border border-white/10">
        {(['3D', 'List'] as const).map((v) => (
          <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${view === v ? 'bg-blue-600' : 'text-gray-300 hover:text-white'}`}>{v}</button>
        ))}
      </div>
    </div>
  );
};

export default SkillsApp;
