import { create } from 'zustand';
import { AppId, WindowState } from '../types';
import { APP_CONFIG } from '../constants';
import { MENU_BAR_HEIGHT, dockSpace } from '../layout';

interface StoreState {
  windows: Record<string, WindowState>;
  activeWindowId: string | null;
  zCounter: number;

  openWindow: (id: AppId) => void;
  closeWindow: (id: string) => void;
  closeAll: () => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindow: (id: string, patch: Partial<Pick<WindowState, 'position' | 'size'>>) => void;
}

/** The visible window closest to the front, which takes focus when the active one goes away. */
const topWindowId = (windows: Record<string, WindowState>): string | null =>
  Object.values(windows)
    .filter((w) => !w.isMinimized)
    .sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null;

export const useStore = create<StoreState>((set, get) => ({
  windows: {},
  activeWindowId: null,
  zCounter: 100,

  openWindow: (id) => {
    const { windows, zCounter } = get();
    if (windows[id]) {
      get().focusWindow(id);
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const available = vh - MENU_BAR_HEIGHT - dockSpace(vh);
    const width = Math.round(Math.min(vw * 0.7, 960));
    const height = Math.round(Math.min(available * 0.88, 680));
    const cascade = ((Object.keys(windows).length % 5) - 1) * 28;

    set({
      windows: {
        ...windows,
        [id]: {
          id,
          title: APP_CONFIG.find((app) => app.id === id)?.title ?? 'Window',
          isMinimized: false,
          isMaximized: false,
          position: {
            x: Math.round((vw - width) / 2 + cascade),
            y: Math.max(MENU_BAR_HEIGHT + 8, Math.round(MENU_BAR_HEIGHT + (available - height) / 2 + cascade)),
          },
          size: { width, height },
          zIndex: zCounter + 1,
        },
      },
      zCounter: zCounter + 1,
      activeWindowId: id,
    });
  },

  closeWindow: (id) =>
    set((state) => {
      const { [id]: _closed, ...windows } = state.windows;
      return { windows, activeWindowId: topWindowId(windows) };
    }),

  closeAll: () => set({ windows: {}, activeWindowId: null }),

  minimizeWindow: (id) =>
    set((state) => {
      if (!state.windows[id]) return state;
      const windows = { ...state.windows, [id]: { ...state.windows[id], isMinimized: true } };
      return { windows, activeWindowId: topWindowId(windows) };
    }),

  maximizeWindow: (id) =>
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      return { windows: { ...state.windows, [id]: { ...win, isMaximized: !win.isMaximized } } };
    }),

  // Also restores a minimized window. Ignores ids that are already closed (e.g. a click mid exit animation).
  focusWindow: (id) =>
    set((state) => {
      const win = state.windows[id];
      if (!win) return state;
      const zIndex = state.zCounter + 1;
      return {
        windows: { ...state.windows, [id]: { ...win, isMinimized: false, zIndex } },
        zCounter: zIndex,
        activeWindowId: id,
      };
    }),

  updateWindow: (id, patch) =>
    set((state) => {
      const win = state.windows[id];
      return win ? { windows: { ...state.windows, [id]: { ...win, ...patch } } } : state;
    }),
}));
