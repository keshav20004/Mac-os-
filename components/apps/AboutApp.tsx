import React from 'react';
import { Github, Linkedin, Mail, FileText, MapPin } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { HIGHLIGHTS, PROFILE } from '../../constants';
import { useStore } from '../../store/useStore';
import { AppId } from '../../types';
import { Avatar } from '../Avatar';

export const AboutApp: React.FC = () => {
  const openWindow = useStore((s) => s.openWindow);

  return (
    <div className="h-full overflow-y-auto p-6 @2xl:p-8">
      <div className="flex flex-col @2xl:flex-row gap-8">
        <div className="@2xl:w-56 shrink-0 flex flex-col items-center text-center gap-5">
          <Avatar className="w-36 h-36 text-5xl" />
          <div>
            <h3 className="text-2xl font-bold">{PROFILE.name}</h3>
            <p className="text-blue-300 mt-1">{PROFILE.role}</p>
            <p className="text-sm text-gray-400">{PROFILE.tagline}</p>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-gray-400"><MapPin size={14} /> {PROFILE.location}</p>
          </div>
          <div className="flex gap-3">
            <IconLink icon={Github} label="GitHub" href={PROFILE.github} />
            <IconLink icon={Linkedin} label="LinkedIn" href={PROFILE.linkedin} />
            <IconLink icon={Mail} label="Email" onClick={() => openWindow(AppId.CONTACT)} />
            <IconLink icon={FileText} label="Resume" onClick={() => openWindow(AppId.RESUME)} />
          </div>
        </div>

        <div className="flex-1 space-y-7">
          <section>
            <h3 className="text-lg font-semibold mb-2">About me</h3>
            <p className="text-gray-300 leading-relaxed">{PROFILE.summary}</p>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-3">Highlights</h3>
            <dl className="grid grid-cols-1 @md:grid-cols-3 gap-3">
              {HIGHLIGHTS.map((h) => (
                <div key={h.label} className="flex flex-col-reverse justify-end p-4 bg-white/5 rounded-xl border border-white/10">
                  <dt className="mt-1 text-xs leading-snug text-gray-400">{h.label}</dt>
                  <dd className="text-2xl font-bold text-blue-300">{h.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="flex flex-wrap gap-3">
            <button onClick={() => openWindow(AppId.PROJECTS)} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-semibold transition-colors">See projects</button>
            <button onClick={() => openWindow(AppId.EXPERIENCE)} className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold transition-colors">See experience</button>
          </section>
        </div>
      </div>
    </div>
  );
};

const IconLink: React.FC<{ icon: LucideIcon; label: string; href?: string; onClick?: () => void }> = ({ icon: Icon, label, href, onClick }) => {
  const className = 'p-2.5 bg-white/10 rounded-full hover:bg-blue-500/30 hover:text-blue-200 transition-colors';
  return href
    ? <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={className}><Icon size={18} /></a>
    : <button onClick={onClick} aria-label={label} title={label} className={className}><Icon size={18} /></button>;
};
