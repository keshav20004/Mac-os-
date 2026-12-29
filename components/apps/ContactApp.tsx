import React, { useState } from 'react';
import { Mail, Send, Github, Linkedin, MapPin, Copy, Check } from 'lucide-react';
import { PROFILE } from '../../constants';

const FIELD = 'w-full bg-white/5 border border-white/15 rounded-lg py-2.5 px-3.5 text-sm placeholder-gray-500 outline-none focus:border-blue-400 transition-colors';

export const ContactApp: React.FC = () => {
  const [opened, setOpened] = useState(false);
  const [copied, setCopied] = useState(false);

  // There is no backend, so hand the message to the visitor's own email app
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(String(data.get('subject')));
    const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('name')}`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setOpened(true);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is on screen and selectable
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#1e293b]">
      <div className="min-h-full flex flex-col @2xl:flex-row">
        <div className="@2xl:w-72 shrink-0 bg-black/20 p-6 @2xl:p-8 flex flex-col gap-6">
          <div>
            <h3 className="text-2xl font-bold">Get in touch</h3>
            <p className="mt-1 text-sm text-gray-400">Roles, collaborations, or questions about my work.</p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2.5">
              <Mail size={16} className="text-blue-400 shrink-0" />
              <a href={`mailto:${PROFILE.email}`} className="hover:underline">{PROFILE.email}</a>
              <button onClick={copyEmail} aria-label="Copy email address" className="p-1.5 rounded hover:bg-white/10">
                {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              </button>
            </div>
            <div className="flex items-center gap-2.5"><MapPin size={16} className="text-blue-400" /> {PROFILE.location}</div>
          </div>

          <div className="flex gap-3">
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="p-2.5 bg-white/10 rounded-lg hover:bg-blue-600 transition-colors"><Github size={18} /></a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="p-2.5 bg-white/10 rounded-lg hover:bg-blue-600 transition-colors"><Linkedin size={18} /></a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 p-6 @2xl:p-8 space-y-4">
          <Field label="Name"><input required name="name" autoComplete="name" className={FIELD} /></Field>
          <Field label="Subject"><input required name="subject" className={FIELD} /></Field>
          <Field label="Message"><textarea required name="message" rows={6} className={`${FIELD} resize-none`} /></Field>

          <button type="submit" className="w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 transition-colors">
            <Send size={16} /> Open in your email app
          </button>
          <p role="status" className="text-sm text-gray-300 min-h-5">
            {opened && `Your email app should now be open with the message ready to send. If it isn't, write to ${PROFILE.email}.`}
          </p>
        </form>
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block">
    <span className="block mb-1.5 text-sm font-medium text-gray-300">{label}</span>
    {children}
  </label>
);
