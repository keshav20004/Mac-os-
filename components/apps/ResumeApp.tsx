import React from 'react';
import { Download } from 'lucide-react';
import { EXPERIENCE, PROFILE, PROJECTS, RESUME_EXPERIENCE_IDS, SKILL_GROUPS } from '../../constants';

const linkText = (url: string) => url.replace(/^https:\/\/(www\.)?|\/$/g, '');

export const ResumeApp: React.FC = () => {
  const jobs = EXPERIENCE.filter((e) => RESUME_EXPERIENCE_IDS.includes(e.id));
  const education = EXPERIENCE.filter((e) => e.kind === 'education');

  return (
    <div className="h-full flex flex-col bg-[#525659]">
      <div className="shrink-0 flex items-center justify-between px-4 py-2 bg-[#323639] text-sm">
        <span className="text-gray-300">Keshav_Bajpai_Resume.pdf</span>
        <a href={PROFILE.resumePdf} download className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 font-semibold transition-colors">
          <Download size={14} /> Download PDF
        </a>
      </div>

      <div className="flex-1 overflow-y-auto p-3 @2xl:p-8">
        <article className="max-w-[850px] mx-auto bg-white shadow-2xl text-gray-800 p-6 @2xl:p-12 text-sm leading-relaxed">
          <header className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900 uppercase">{PROFILE.name}</h1>
            <p className="font-semibold text-gray-900">{PROFILE.role} | {PROFILE.tagline}</p>
            <p className="mt-1 flex flex-wrap justify-center gap-x-4">
              <span>{PROFILE.location}</span>
              <ResumeLink href={`mailto:${PROFILE.email}`}>{PROFILE.email}</ResumeLink>
              <ResumeLink href={PROFILE.linkedin}>{linkText(PROFILE.linkedin)}</ResumeLink>
              <ResumeLink href={PROFILE.github}>{linkText(PROFILE.github)}</ResumeLink>
            </p>
          </header>

          <Section title="Summary"><p>{PROFILE.summary}</p></Section>

          <Section title="Technical Skills">
            {SKILL_GROUPS.map((g) => <p key={g.name}><strong className="text-gray-900">{g.name}:</strong> {g.skills.join(', ')}</p>)}
          </Section>

          <Section title="Experience">
            {jobs.map((job) => (
              <div key={job.id}>
                <Row left={<><strong className="text-gray-900">{job.role}</strong> | {job.company} | {job.location}</>} right={job.date} />
                {job.streams.map((s) => (
                  <div key={s.title} className="mt-3">
                    <h3 className="font-bold italic text-gray-900">{s.title}{s.stack && ` (${s.stack})`}</h3>
                    <ul className="list-disc pl-5 space-y-1 mt-1">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  </div>
                ))}
              </div>
            ))}
          </Section>

          <Section title="Projects">
            <div className="space-y-3">
              {PROJECTS.filter((p) => p.featured).map((p) => {
                const url = p.demoUrl ?? p.githubUrl!;
                return (
                  <div key={p.id}>
                    <p><strong className="text-gray-900">{p.title}</strong> | {p.demoUrl ? 'Live' : 'GitHub'}: <ResumeLink href={url}>{linkText(url)}</ResumeLink></p>
                    <p className="italic">{p.tags.join(', ')} | {p.date}</p>
                    <p>{p.description}</p>
                  </div>
                );
              })}
            </div>
          </Section>

          <Section title="Education">
            {education.map((e) => (
              <div key={e.id}>
                <Row left={<><strong className="text-gray-900">{e.role}</strong> | {e.streams[0].title}</>} right={e.date} />
                <p>{e.company}, {e.location}</p>
              </div>
            ))}
          </Section>
        </article>
      </div>
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="mb-5">
    <h2 className="font-bold text-gray-900 uppercase border-b border-gray-500 mb-2">{title}</h2>
    {children}
  </section>
);

const Row: React.FC<{ left: React.ReactNode; right: string }> = ({ left, right }) => (
  <div className="flex flex-col @2xl:flex-row justify-between gap-x-4">
    <span>{left}</span>
    <span className="whitespace-nowrap">{right}</span>
  </div>
);

const ResumeLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-800 hover:underline break-all">{children}</a>
);
