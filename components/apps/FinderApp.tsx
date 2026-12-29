import React, { useState } from 'react';
import { Folder, FileText, Search, LayoutGrid, HardDrive } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { APP_CONFIG, PROFILE, PROJECTS } from '../../constants';
import { useStore } from '../../store/useStore';

interface Item {
  id: string;
  name: string;
  icon: LucideIcon;
  tile: string;
  place: 'apps' | 'projects' | 'docs';
  open: () => void;
}

const PLACES: { id: 'all' | Item['place']; name: string; icon: LucideIcon }[] = [
  { id: 'all', name: 'All Files', icon: HardDrive },
  { id: 'apps', name: 'Applications', icon: LayoutGrid },
  { id: 'projects', name: 'Projects', icon: Folder },
  { id: 'docs', name: 'Documents', icon: FileText },
];

const openUrl = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

export const FinderApp: React.FC = () => {
  const openWindow = useStore((s) => s.openWindow);
  const [selected, setSelected] = useState<string | null>(null);
  const [place, setPlace] = useState<(typeof PLACES)[number]['id']>('all');
  const [query, setQuery] = useState('');

  const items: Item[] = [
    ...APP_CONFIG.filter((a) => a.id !== 'finder').map((a): Item => ({
      id: a.id, name: a.title, icon: a.icon, tile: a.color, place: 'apps', open: () => openWindow(a.id),
    })),
    { id: 'resume-pdf', name: 'Resume.pdf', icon: FileText, tile: 'bg-red-600', place: 'docs', open: () => openUrl(PROFILE.resumePdf) },
    ...PROJECTS.map((p): Item => ({
      id: p.id, name: p.title, icon: p.icon, tile: p.cover, place: 'projects', open: () => openUrl((p.demoUrl ?? p.githubUrl)!),
    })),
  ];
  const q = query.trim().toLowerCase();
  const visible = items.filter((i) => (place === 'all' || i.place === place) && i.name.toLowerCase().includes(q));

  return (
    <div className="h-full flex flex-col bg-[#1e1e1e] select-none">
      <div className="shrink-0 h-12 border-b border-white/10 flex items-center justify-between gap-4 px-4 bg-white/5">
        <h3 className="font-bold text-sm whitespace-nowrap">{PLACES.find((p) => p.id === place)!.name}</h3>
        <label className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            aria-label="Search files"
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-white/10 border border-white/10 rounded-md py-1 pl-8 pr-2 text-sm w-40 @2xl:w-52 outline-none focus:border-blue-400"
          />
        </label>
      </div>

      <div className="flex-1 min-h-0 flex flex-col @lg:flex-row">
        <div className="shrink-0 @lg:w-40 bg-black/20 p-2 flex @lg:flex-col gap-1 overflow-x-auto">
          {PLACES.map((p) => (
            <button
              key={p.id}
              aria-pressed={place === p.id}
              onClick={() => setPlace(p.id)}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors ${place === p.id ? 'bg-white/15' : 'text-gray-400 hover:bg-white/5'}`}
            >
              <p.icon size={14} className="text-blue-400" /> {p.name}
            </button>
          ))}
        </div>

        <div className="flex-1 min-h-0 p-4 overflow-y-auto" onClick={() => setSelected(null)}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-3">
            {visible.map((item) => (
              <button
                key={item.id}
                // Double-click with a mouse; a single tap on touch; Enter on the keyboard (detail === 0)
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected(item.id);
                  if (e.detail === 0 || window.matchMedia('(pointer: coarse)').matches) item.open();
                }}
                onDoubleClick={() => !window.matchMedia('(pointer: coarse)').matches && item.open()}
                className={`flex flex-col items-center gap-2 p-2 rounded-lg ${selected === item.id ? 'bg-blue-600/50' : 'hover:bg-white/5'}`}
              >
                <span className={`w-12 h-12 rounded-xl ${item.tile} flex items-center justify-center shadow-lg`}>
                  <item.icon size={24} />
                </span>
                <span className="text-xs text-center leading-tight">{item.name}</span>
              </button>
            ))}
          </div>
          {visible.length === 0 && <p className="py-12 text-center text-sm text-gray-400">No files match "{query}".</p>}
        </div>
      </div>

      <div className="shrink-0 h-7 border-t border-white/10 bg-white/5 flex items-center px-4 text-xs text-gray-400">
        {visible.length} {visible.length === 1 ? 'item' : 'items'}
      </div>
    </div>
  );
};
