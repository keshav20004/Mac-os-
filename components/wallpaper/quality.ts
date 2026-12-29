const WINDOW = 60; // frames averaged together
const SLOW = 1 / 45;
const STEADY = 1 / 57;
const STEP = 0.15;
const MIN = 0.55;

/**
 * Chooses a resolution scale this computer can keep up with. One slow spell is
 * ignored, and after a long smooth spell it tries a sharper picture again.
 */
export const createQuality = (onChange: () => void) => {
  let scale = 1, frames = 0, elapsed = 0, slow = 0, steady = 0, retries = 2;
  const set = (value: number) => {
    scale = value;
    slow = steady = 0;
    onChange();
  };
  return {
    get scale() { return scale; },
    /** Report the time since the previous frame, in seconds */
    sample(gap: number) {
      if (gap > 0.25) return; // the tab was hidden
      elapsed += gap;
      if (++frames < WINDOW) return;
      const average = elapsed / frames;
      frames = elapsed = 0;
      slow = average > SLOW ? slow + 1 : 0;
      steady = average < STEADY ? steady + 1 : 0;
      if (slow === 2 && scale > MIN) set(Math.max(MIN, scale - STEP));
      else if (steady === 8 && scale < 1 && retries > 0) {
        retries--;
        set(Math.min(1, scale + STEP));
      }
    },
  };
};
