import React, { useEffect, useRef, useState } from 'react';
import { Wifi, BatteryFull, Search } from 'lucide-react';
import { APP_CONFIG, PROFILE } from '../constants';
import { useStore } from '../store/useStore';
import { AppId } from '../types';

export interface SystemActions {
  onLogOut: () => void;
  onRestart: () => void;
  onShutDown: () => void;
}

interface MenuItem {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

const openUrl = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

export const MenuBar: React.FC<SystemActions> = ({ onLogOut, onRestart, onShutDown }) => {
  const { activeWindowId, windows, openWindow, closeWindow, closeAll, minimizeWindow, maximizeWindow } = useStore();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onPointer = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenMenu(null);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  const noWindow = !activeWindowId;
  const menus: { id: string; label: React.ReactNode; className?: string; items: MenuItem[] }[] = [
    {
      id: 'System',
      label: (
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden>
          <path d="M17.056 12.56c-.035 1.904 1.649 2.535 1.725 2.569-1.407 2.059-2.898 2.414-3.57 2.443-1.36.052-2.67-.817-3.37-1.11-.703-.292-1.815.867-2.986.867-3.085 0-5.186-2.597-5.186-5.467 0-3.36 2.083-5.06 4.093-5.06 1.085 0 2.128.666 2.784.666.657 0 1.834-.78 3.37-.62 1.173.124 2.316.793 2.96 1.74-.083.053-1.782 1.044-1.82 2.973zm-2.32-6.59c.704-.852 1.18-2.028 1.047-3.21-1.018.043-2.257.683-2.99 1.56-.649.767-1.217 2.007-1.065 3.142 1.135.088 2.29-.62 3.007-1.492z" />
        </svg>
      ),
      items: [
        { label: `About ${PROFILE.name}`, onSelect: () => openWindow(AppId.ABOUT) },
        { label: 'Restart…', onSelect: onRestart },
        { label: 'Shut Down…', onSelect: onShutDown },
        { label: 'Log Out', onSelect: onLogOut },
      ],
    },
    {
      id: 'File',
      label: 'File',
      className: 'hidden sm:block',
      items: [
        { label: 'Open Resume', onSelect: () => openWindow(AppId.RESUME) },
        { label: 'View Resume PDF', onSelect: () => openUrl(PROFILE.resumePdf) },
        { label: 'Close Window', disabled: noWindow, onSelect: () => closeWindow(activeWindowId!) },
      ],
    },
    {
      id: 'Go',
      label: 'Go',
      items: APP_CONFIG.map((app) => ({ label: app.title, onSelect: () => openWindow(app.id) })),
    },
    {
      id: 'Window',
      label: 'Window',
      className: 'hidden sm:block',
      items: [
        { label: 'Minimize', disabled: noWindow, onSelect: () => minimizeWindow(activeWindowId!) },
        { label: 'Zoom', disabled: noWindow, onSelect: () => maximizeWindow(activeWindowId!) },
        { label: 'Close All', disabled: Object.keys(windows).length === 0, onSelect: closeAll },
      ],
    },
    {
      id: 'Connect',
      label: 'Connect',
      items: [
        { label: 'Email Me', onSelect: () => openWindow(AppId.CONTACT) },
        { label: 'GitHub', onSelect: () => openUrl(PROFILE.github) },
        { label: 'LinkedIn', onSelect: () => openUrl(PROFILE.linkedin) },
      ],
    },
  ];

  return (
    <header ref={barRef} className="h-8 absolute inset-x-0 top-0 z-50 flex items-center justify-between px-2 sm:px-3 text-xs font-medium text-white/90 bg-black/35 backdrop-blur-xl border-b border-white/10">
      <nav aria-label="Menu bar" className="flex items-center h-full">
        {menus.map((menu, i) => (
          <React.Fragment key={menu.id}>
            <div className={`relative h-full ${menu.className ?? ''}`}>
              <button
                aria-label={menu.id}
                aria-expanded={openMenu === menu.id}
                onClick={() => setOpenMenu(openMenu === menu.id ? null : menu.id)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && openMenu && setOpenMenu(menu.id)}
                className={`h-full px-2.5 flex items-center rounded transition-colors ${openMenu === menu.id ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                {menu.label}
              </button>
              {openMenu === menu.id && (
                <div className="absolute left-0 top-full mt-1 min-w-48 p-1 rounded-lg border border-white/15 bg-[#262b2f] shadow-2xl">
                  {menu.items.map((item) => (
                    <button
                      key={item.label}
                      disabled={item.disabled}
                      onClick={() => { setOpenMenu(null); item.onSelect(); }}
                      className="block w-full text-left px-2.5 py-1.5 rounded text-[13px] font-normal enabled:hover:bg-blue-600 disabled:text-white/35"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {i === 0 && <span className="hidden md:block px-2 font-bold">{PROFILE.name}</span>}
          </React.Fragment>
        ))}
      </nav>

      <div className="flex items-center gap-3 pr-1">
        <BatteryFull size={17} className="hidden md:block" aria-hidden />
        <Wifi size={15} className="hidden md:block" aria-hidden />
        <button aria-label="Search files" onClick={() => openWindow(AppId.FINDER)} className="p-1 rounded hover:bg-white/10">
          <Search size={14} />
        </button>
        <Clock />
      </div>
    </header>
  );
};

const Clock: React.FC = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time className="tabular-nums whitespace-nowrap">
      <span className="hidden sm:inline">{now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}&nbsp; </span>
      {now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
    </time>
  );
};
