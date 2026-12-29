import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, GraduationCap } from 'lucide-react';
import { EXPERIENCE } from '../../constants';

export const ExperienceApp: React.FC = () => (
  <div className="h-full overflow-y-auto bg-[#0f172a]">
    <div className="max-w-3xl mx-auto p-6 @2xl:p-8">
      <h3 className="text-2xl font-bold mb-8">Career journey</h3>

      <ol className="relative border-l-2 border-white/10 ml-4 space-y-10">
        {EXPERIENCE.map((item, idx) => {
          const Icon = item.kind === 'work' ? Briefcase : GraduationCap;
          return (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + idx * 0.1, duration: 0.4, ease: 'easeOut' }}
              className="relative pl-8 @2xl:pl-10"
            >
              <span className="absolute -left-[17px] top-0 w-8 h-8 rounded-full bg-green-600 border-4 border-[#0f172a] flex items-center justify-center">
                <Icon size={13} />
              </span>

              <div className="flex flex-col @2xl:flex-row @2xl:items-baseline justify-between gap-x-4">
                <h4 className="text-lg font-bold text-green-300">{item.role}</h4>
                <span className="text-sm text-gray-400 whitespace-nowrap">{item.date}</span>
              </div>
              <p className="text-white/90">{item.company}{item.location && <span className="text-gray-400"> · {item.location}</span>}</p>

              {item.streams.map((stream) => (
                <div key={stream.title} className="mt-4">
                  <h5 className="font-semibold text-sm text-white">
                    {stream.title}
                    {stream.stack && <span className="font-normal text-gray-400"> ({stream.stack})</span>}
                  </h5>
                  {stream.points.length > 0 && (
                    <ul className="mt-2 space-y-2 list-disc pl-4 marker:text-green-500 text-sm leading-relaxed text-gray-300">
                      {stream.points.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </motion.li>
          );
        })}
      </ol>
    </div>
  </div>
);
