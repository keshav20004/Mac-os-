import React from 'react';
import { PROFILE } from '../constants';

/** Monogram avatar. Pass sizing and text size through className. */
export const Avatar: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    role="img"
    aria-label={PROFILE.name}
    className={`rounded-full shrink-0 flex items-center justify-center bg-[#e8b989] font-semibold tracking-tight text-[#132328] shadow-lg ${className}`}
  >
    {PROFILE.initials}
  </div>
);
