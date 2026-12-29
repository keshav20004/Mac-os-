import { useEffect, useState } from 'react';

export const MENU_BAR_HEIGHT = 32;
/** Phones, in either orientation: windows fill the screen and cannot be dragged or resized */
export const isCompact = (vw: number, vh: number) => vw < 768 || isShort(vh);
/** A phone on its side. Matches the `short` variant in index.css. */
export const isShort = (vh: number) => vh <= 500;
/** Space kept free at the bottom so the dock never covers a full-size window */
export const dockSpace = (vh: number) => (isShort(vh) ? 62 : 92);

export const useViewport = () => {
  const [size, setSize] = useState({ vw: window.innerWidth, vh: window.innerHeight });
  useEffect(() => {
    const update = () => setSize({ vw: window.innerWidth, vh: window.innerHeight });
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return size;
};
