import React, { lazy, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FileText, Folder, HardDrive } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { MenuBar, SystemActions } from './MenuBar';
import { Dock } from './Dock';
import { Window } from './Window';
import { useStore } from '../store/useStore';
import { AppId } from '../types';
import { AboutApp } from './apps/AboutApp';
import { ProjectsApp } from './apps/ProjectsApp';
import { TerminalApp } from './apps/TerminalApp';
import { ResumeApp } from './apps/ResumeApp';
import { ExperienceApp } from './apps/ExperienceApp';
import { ContactApp } from './apps/ContactApp';
import { FinderApp } from './apps/FinderApp';

// three.js is most of the bundle, so load it only when Skills is opened
const SkillsApp = lazy(() => import('./apps/SkillsApp'));

const APPS: Record<AppId, React.ReactNode> = {
  [AppId.ABOUT]: <AboutApp />,
  [AppId.PROJECTS]: <ProjectsApp />,
  [AppId.SKILLS]: <SkillsApp />,
  [AppId.TERMINAL]: <TerminalApp />,
  [AppId.RESUME]: <ResumeApp />,
  [AppId.EXPERIENCE]: <ExperienceApp />,
  [AppId.CONTACT]: <ContactApp />,
  [AppId.FINDER]: <FinderApp />,
};

export const Desktop: React.FC<SystemActions> = (actions) => {
  const windows = useStore((s) => s.windows);
  const openWindow = useStore((s) => s.openWindow);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <MenuBar {...actions} />

      <div className="absolute top-12 right-4 flex flex-col short:flex-row-reverse gap-4">
        <DesktopIcon label="Resume.pdf" icon={FileText} onClick={() => openWindow(AppId.RESUME)} />
        <DesktopIcon label="Projects" icon={Folder} onClick={() => openWindow(AppId.PROJECTS)} />
        <DesktopIcon label="Macintosh HD" icon={HardDrive} onClick={() => openWindow(AppId.FINDER)} />
      </div>

      {/* Window layer. Minimized windows stay mounted so apps keep their state. */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <AnimatePresence>
          {Object.values(windows).map((win) => (
            <Window key={win.id} window={win}>
              <Suspense fallback={<div className="h-full flex items-center justify-center text-sm text-gray-400">Loading…</div>}>
                {APPS[win.id]}
              </Suspense>
            </Window>
          ))}
        </AnimatePresence>
      </div>

      <Dock />
    </div>
  );
};

const DesktopIcon: React.FC<{ label: string; icon: LucideIcon; onClick: () => void }> = ({ label, icon: Icon, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1 w-24 group">
    <span className="w-16 h-16 bg-black/25 border border-white/15 rounded-2xl flex items-center justify-center group-hover:bg-white/20 transition-colors shadow-lg">
      <Icon className="text-sky-300" size={30} />
    </span>
    <span className="text-white text-xs font-medium whitespace-nowrap drop-shadow-md px-2 py-0.5 rounded group-hover:bg-blue-600 transition-colors">{label}</span>
  </button>
);
