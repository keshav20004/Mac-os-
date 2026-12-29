import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Github } from 'lucide-react';
import { PROJECTS } from '../../constants';

const CATEGORIES = ['All', ...new Set(PROJECTS.map((p) => p.category))];

export const ProjectsApp: React.FC = () => {
  const [filter, setFilter] = useState('All');
  const visible = PROJECTS.filter((p) => filter === 'All' || p.category === filter);

  return (
    <div className="h-full flex flex-col bg-[#0f172a]">
      <div className="shrink-0 p-4 border-b border-white/10 bg-black/20 flex gap-2 overflow-x-auto">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            aria-pressed={filter === cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === cat ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="relative grid grid-cols-1 @xl:grid-cols-2 @4xl:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project) => (
              <motion.article
                key={project.id}
                layout="position"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="group flex flex-col bg-white/5 rounded-xl border border-white/10 overflow-hidden hover:border-blue-400/50 transition-colors"
              >
                <div className={`h-28 shrink-0 flex items-center justify-center ${project.cover}`}>
                  <project.icon size={44} strokeWidth={1.5} className="text-white/90 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold leading-tight">{project.title}</h3>
                  <p className="mt-1 text-xs text-gray-400">{project.category}{project.date && ` · ${project.date}`}</p>
                  <p className="mt-2 text-sm leading-relaxed text-gray-300 flex-1">{project.description}</p>

                  <div className="flex flex-wrap gap-1.5 my-4">
                    {project.tags.map((tag) => (
                      <span key={tag} className="text-xs text-blue-200 bg-blue-500/15 px-2 py-0.5 rounded">{tag}</span>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    {project.demoUrl && (
                      <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 py-2 rounded-lg text-sm font-semibold transition-colors">
                        <ExternalLink size={14} /> Demo
                      </a>
                    )}
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 py-2 rounded-lg text-sm font-semibold transition-colors">
                        <Github size={14} /> Code
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
