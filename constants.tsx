import { AppId, Project, SkillGroup, TimelineItem } from './types';
import {
  User, Code, Brain, Briefcase, Terminal, Mail, FileText, Folder,
  ClipboardCheck, SearchCode, Hand, BookOpen, VolumeX, Footprints, Grid3x3, Focus
} from 'lucide-react';

// Single source of truth for the portfolio. Every app (About, Resume, Terminal, ...) reads from here.

export const PROFILE = {
  name: 'Keshav Bajpai',
  initials: 'KB',
  role: 'AI Engineer',
  tagline: 'AI Agents, RAG & MCP',
  location: 'Lucknow, India',
  email: 'ikeshav62@gmail.com',
  github: 'https://github.com/keshav20004',
  linkedin: 'https://www.linkedin.com/in/keshav-bajpai-3409322b6/',
  resumePdf: '/Keshav_Bajpai_Resume.pdf',
  summary:
    'AI Engineer at i8CLOUD (i8X Labs) building production LLM systems: RAG over 1,000+ documents, AI agents, and Model Context Protocol (MCP) servers that connect LLMs to Workday and Odoo. Built Workday write tools verified on a live tenant, secured per-user OAuth tokens, and shipped a 28% processing-time cut to production.',
};

export const HIGHLIGHTS = [
  { value: '22', label: 'MCP tools in the Workday server' },
  { value: '1,000+', label: 'Documents in the RAG pipeline' },
  { value: '28%', label: 'Processing time cut in production' },
];

export const APP_CONFIG = [
  { id: AppId.FINDER, title: 'Finder', icon: Folder, color: 'bg-blue-600' },
  { id: AppId.ABOUT, title: 'About Me', icon: User, color: 'bg-slate-500' },
  { id: AppId.PROJECTS, title: 'Projects', icon: Code, color: 'bg-teal-600' },
  { id: AppId.SKILLS, title: 'Skills', icon: Brain, color: 'bg-amber-500' },
  { id: AppId.EXPERIENCE, title: 'Experience', icon: Briefcase, color: 'bg-green-600' },
  { id: AppId.TERMINAL, title: 'Terminal', icon: Terminal, color: 'bg-gray-800' },
  { id: AppId.CONTACT, title: 'Contact', icon: Mail, color: 'bg-sky-500' },
  { id: AppId.RESUME, title: 'Resume', icon: FileText, color: 'bg-red-600' },
];

export const PROJECTS: Project[] = [
  {
    id: 'answer-eval',
    title: 'AI Answer Evaluation System',
    description: "Grades university answer sheets from PDFs of the question paper, student answers and an optional answer key, using Gemini's PDF vision to read handwriting, diagrams and equations.",
    tags: ['React', 'TypeScript', 'Gemini API'],
    icon: ClipboardCheck,
    cover: 'bg-[#2f5d62]',
    date: 'Aug 2025 - Apr 2026',
    featured: true,
    demoUrl: 'https://eval01.netlify.app/',
    category: 'AI/ML'
  },
  {
    id: 'research-agent',
    title: 'AI Research Agent',
    description: 'Search-and-scrape agent on a local Qwen3 model with deterministic routing to web search, scraping, GitHub profile parsing or a direct answer, so queries run without paid LLM APIs.',
    tags: ['Python', 'Streamlit', 'Qwen3', 'LM Studio'],
    icon: SearchCode,
    cover: 'bg-[#34516e]',
    date: 'Dec 2025 - Jan 2026',
    featured: true,
    githubUrl: 'https://github.com/keshav20004/local-LLM',
    category: 'AI/ML'
  },
  {
    id: 'gesture-math',
    title: 'AI Math & Gesture Recognition',
    description: 'Solves hand-drawn equations in real time, using OpenCV to track gestures and the Gemini API to work out the answer.',
    tags: ['Python', 'OpenCV', 'Streamlit', 'Gemini'],
    icon: Hand,
    cover: 'bg-[#8a4b38]',
    githubUrl: 'https://github.com/keshav20004/AI-gesture-',
    category: 'AI/ML'
  },
  {
    id: 'gita',
    title: 'Gita Wallpaper',
    description: 'Native Android app that shows a random Bhagavad Gita verse on every unlock. Supports Sanskrit, Hindi and English, and works offline.',
    tags: ['Android', 'Java', 'SQLite'],
    icon: BookOpen,
    cover: 'bg-[#a3702c]',
    githubUrl: 'https://github.com/keshav20004/GitaWallpaper',
    category: 'Mobile'
  },
  {
    id: 'stfu',
    title: 'STFU 🤫',
    description: 'Plays back the audio it hears with a 2-second delay, to discourage loud speakers in public spaces.',
    tags: ['PWA', 'JavaScript', 'Audio API'],
    icon: VolumeX,
    cover: 'bg-[#7d3636]',
    demoUrl: 'https://stfu01.netlify.app/',
    githubUrl: 'https://github.com/keshav20004/stfu-pwa',
    category: 'Web'
  },
  {
    id: 'pedometer',
    title: 'Pedometer PWA',
    description: 'Counts steps using the device motion sensors, with dark mode, persistent storage and battery optimization.',
    tags: ['PWA', 'Accelerometer', 'Service Worker'],
    icon: Footprints,
    cover: 'bg-[#3d6647]',
    demoUrl: 'https://pedometer01.netlify.app/',
    githubUrl: 'https://github.com/keshav20004/pedometer',
    category: 'Web'
  },
  {
    id: 'wordle',
    title: 'Wordle Clone',
    description: 'Responsive word guessing game with daily challenges and on-screen keyboard feedback, for mobile and desktop.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    icon: Grid3x3,
    cover: 'bg-[#5d6b34]',
    demoUrl: 'https://wordle01.netlify.app',
    category: 'Web'
  },
  {
    id: 'yt-focus',
    title: 'YT Focus Mode',
    description: 'Chrome extension that removes YouTube distractions by blocking the home feed, recommendations and Shorts.',
    tags: ['Extension', 'JavaScript', 'CSS'],
    icon: Focus,
    cover: 'bg-[#4a5257]',
    githubUrl: 'https://github.com/keshav20004/yt-focus-mode',
    category: 'Web'
  }
];

export const EXPERIENCE: TimelineItem[] = [
  {
    id: 'i8cloud',
    kind: 'work',
    role: 'Technology Analyst (AI Engineering)',
    company: 'i8CLOUD Consulting, i8X Labs',
    location: 'Lucknow',
    date: 'Feb 2026 - Present',
    streams: [
      {
        title: 'Workday MCP Server',
        stack: 'Python, FastMCP, Redis, gRPC, Docker',
        points: [
          'Rebuilt and extended a 22-tool MCP server that lets AI agents read and update Workday; built the hire_employee and create_position write tools with preview-and-confirm, verified by live hires on a Workday tenant.',
          'Implemented per-user OAuth token isolation: refresh tokens in the database, an encrypted cache of access tokens in Redis, refresh locking and rotation, plus API-key callers with per-caller rate limits and tool-call audit logs.',
          'Ran a security review that found 3 authentication bugs and fixed 5 further findings; added isolation, static and contract tests, a Docker Compose deployment and a gRPC database backend (25 commits, 11,900+ lines).',
          'Loaded 797 workers and their ratings into a Workday tenant through the API, and analysed real user activity to rank and select the next 10 MCP tools.',
        ]
      },
      {
        title: 'Pulse Origin & Pulse WD',
        stack: 'enterprise AI agent platform',
        points: [
          "Built the agent's RAG pipeline: cleaned 1,000+ documents, migrated vectors from ChromaDB to Dockerized Qdrant, added prompt-injection defenses and exposed retrieval as an agent tool.",
          'Cut processing time by 28% (530 s to 380 s) by loading the Microsoft Presidio PII engine once instead of on every request; my first pull request shipped to production.',
          "Fixed an authorization flaw that let users open other users' chats by chat ID, and added Microsoft Entra ID SSO login to 3 apps (App Center, Pulse Origin, Workday Workflows).",
          'Fixed truncated answers and agent crashes, added tool-failure reporting and step-budget handling to the sync and streaming agent loops, and wrote the Go gRPC chat service with tests.',
          'Built hybrid search combining vector and full-text retrieval over enterprise tickets, with the ingestion pipelines and FastAPI services behind it.',
        ]
      },
      {
        title: 'Workday AI Agents, Automation & Integrations',
        points: [
          'Built 3 Workday AI agents (Shift Swap, Worker Lookup, Time Off); for Shift Swap, designed a custom business object, 2 orchestrations and test data because no ready-made data source existed.',
          'Automated Odoo helpdesk ticket reminders to Microsoft Teams 3 times each weekday, with @mentions of assignees and a direct link to every pending ticket.',
          'Extended an Odoo MCP server with PDF and DOCX resume text extraction, including repair of broken LaTeX ligatures and hidden hyperlinks so AI screening reads every resume correctly.',
        ]
      }
    ]
  },
  {
    // Not on the current one-page resume, so the Resume app leaves it out.
    id: 'neetxcel',
    kind: 'work',
    role: 'AI Engineering Intern',
    company: 'NEETXcel',
    date: 'Feb 2025 - Apr 2025',
    streams: [
      {
        title: 'AI chatbot prototype',
        stack: 'Python, Streamlit, Gemini',
        points: [
          'Developed the initial prototype flow for an AI-powered chatbot, integrating LLMs including Google Gemini.',
          'Used Streamlit to build and iterate quickly on functional prototypes from UI/UX designs.',
        ]
      }
    ]
  },
  {
    id: 'srmcem',
    kind: 'education',
    role: 'B.Tech, Computer Science',
    company: 'Shri Ramswaroop Memorial College of Engineering and Management',
    location: 'Lucknow, India',
    date: '2022 - Apr 2026',
    streams: [{ title: 'CGPA 7.02/10', points: [] }]
  }
];

/** Ids of the EXPERIENCE entries that appear on the resume PDF */
export const RESUME_EXPERIENCE_IDS = ['i8cloud'];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    name: 'AI / LLM',
    color: '#60a5fa',
    skills: [
      'RAG', 'Hybrid search', 'Embeddings', 'Qdrant', 'ChromaDB', 'FAISS', 'AI agents', 'MCP',
      'Prompt engineering', 'Prompt-injection defense', 'PII anonymization (Presidio)',
      'PyTorch', 'Hugging Face Transformers', 'Gemini', 'Qwen'
    ]
  },
  {
    name: 'Backend',
    color: '#34d399',
    skills: [
      'Python', 'FastAPI', 'FastMCP', 'Go', 'gRPC', 'REST APIs', 'OAuth 2.0',
      'Microsoft Entra ID SSO', 'Redis', 'PostgreSQL', 'Microservices'
    ]
  },
  {
    name: 'Enterprise Platforms',
    color: '#fbbf24',
    skills: ['Workday Web Services', 'Workday REST API', 'Workday AI agents', 'Workday orchestrations', 'Odoo', 'Microsoft Teams webhooks']
  },
  {
    name: 'Frontend, DevOps & Testing',
    color: '#fb8c7a',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Docker', 'Docker Compose', 'Git', 'GitHub', 'pytest', 'Locust']
  }
];
