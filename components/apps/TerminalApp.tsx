import React, { useEffect, useRef, useState } from 'react';
import { APP_CONFIG, EXPERIENCE, PROFILE, PROJECTS, SKILL_GROUPS } from '../../constants';
import { useStore } from '../../store/useStore';

interface Entry {
  command?: string;
  output: React.ReactNode;
}

const HELP: [string, string][] = [
  ['about', 'Who am I?'],
  ['experience', 'Where I have worked'],
  ['projects', 'List projects'],
  ['skills', 'List technical skills'],
  ['education', 'Degree'],
  ['contact', 'Email and profiles'],
  ['resume', 'Open my resume'],
  ['open <app>', `Open an app: ${APP_CONFIG.map((a) => a.id).join(', ')}`],
  ['whoami', 'Current user'],
  ['clear', 'Clear the terminal'],
];

const PROMPT = <span className="text-blue-400 shrink-0">keshav@mac:~$</span>;

const timeline = (kind: 'work' | 'education') =>
  EXPERIENCE.filter((e) => e.kind === kind).map((e) => (
    <div key={e.id}><span className="text-blue-400">{e.role}</span>, {e.company} ({e.date})</div>
  ));

export const TerminalApp: React.FC = () => {
  const openWindow = useStore((s) => s.openWindow);
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<Entry[]>([{ output: 'Welcome to KeshavOS Terminal. Type "help" for commands.' }]);
  const [past, setPast] = useState<string[]>([]);
  const [pastIndex, setPastIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll this element only: scrollIntoView would also scroll the window around it
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [entries]);

  const run = (command: string): React.ReactNode => {
    const [name, ...args] = command.toLowerCase().split(/\s+/);
    switch (name) {
      case 'help':
        return HELP.map(([cmd, text]) => <div key={cmd}><span className="inline-block w-28 text-yellow-300">{cmd}</span>{text}</div>);
      case 'whoami':
        return 'keshav';
      case 'about':
        return PROFILE.summary;
      case 'experience':
        return timeline('work');
      case 'education':
        return timeline('education');
      case 'projects':
        return PROJECTS.map((p) => <div key={p.id} className="mb-1"><span className="text-blue-400">{p.title}</span>: {p.description}</div>);
      case 'skills':
        return SKILL_GROUPS.map((g) => <div key={g.name} className="mb-1"><span className="text-blue-400">{g.name}</span>: {g.skills.join(', ')}</div>);
      case 'contact':
        return <>Email: {PROFILE.email}<br />GitHub: {PROFILE.github}<br />LinkedIn: {PROFILE.linkedin}</>;
      case 'resume':
      case 'open': {
        const app = APP_CONFIG.find((a) => a.id === (name === 'resume' ? 'resume' : args[0]));
        if (!app) return `Usage: open <${APP_CONFIG.map((a) => a.id).join('|')}>`;
        openWindow(app.id);
        return `Opening ${app.title}…`;
      }
      default:
        return `Command not found: ${name}. Type "help" for commands.`;
    }
  };

  const submit = () => {
    const command = input.trim();
    setInput('');
    if (!command) return;
    const history = [...past, command];
    setPast(history);
    setPastIndex(history.length);
    if (command.toLowerCase() === 'clear') setEntries([]);
    else {
      const output = run(command);
      setEntries((prev) => [...prev, { command, output }]);
    }
  };

  const recall = (index: number) => {
    const next = Math.max(0, Math.min(index, past.length));
    setPastIndex(next);
    setInput(past[next] ?? '');
  };

  return (
    <div
      ref={scrollRef}
      className="h-full bg-[#16161e] p-4 font-mono text-sm text-green-300 overflow-y-auto cursor-text"
      // Leave the selection alone when the visitor is copying output
      onClick={() => !window.getSelection()?.toString() && inputRef.current?.focus()}
    >
      {entries.map((entry, i) => (
        <div key={i} className="mb-3">
          {entry.command && <div className="flex gap-2 text-white">{PROMPT}<span className="break-all">{entry.command}</span></div>}
          <div className="mt-1 leading-relaxed break-words">{entry.output}</div>
        </div>
      ))}

      <form className="flex gap-2 items-center" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        {PROMPT}
        <input
          ref={inputRef}
          aria-label="Terminal command"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') { e.preventDefault(); recall(pastIndex - 1); }
            if (e.key === 'ArrowDown') { e.preventDefault(); recall(pastIndex + 1); }
          }}
          className="bg-transparent outline-none flex-1 min-w-0 text-white"
          autoFocus
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
        />
      </form>
    </div>
  );
};
