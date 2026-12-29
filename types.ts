import type { LucideIcon } from 'lucide-react';

export enum AppId {
  ABOUT = 'about',
  PROJECTS = 'projects',
  SKILLS = 'skills',
  EXPERIENCE = 'experience',
  TERMINAL = 'terminal',
  CONTACT = 'contact',
  RESUME = 'resume',
  FINDER = 'finder'
}

export interface WindowState {
  id: AppId;
  title: string;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  icon: LucideIcon;
  /** Tailwind background class for the card cover */
  cover: string;
  date?: string;
  /** Listed on the resume */
  featured?: boolean;
  demoUrl?: string;
  githubUrl?: string;
  category: 'AI/ML' | 'Web' | 'Mobile';
}

export interface SkillGroup {
  name: string;
  /** Hex colour used in the 3D view and the list view */
  color: string;
  skills: string[];
}

export interface WorkStream {
  title: string;
  stack?: string;
  points: string[];
}

export interface TimelineItem {
  id: string;
  kind: 'work' | 'education';
  role: string;
  company: string;
  location?: string;
  date: string;
  streams: WorkStream[];
}
