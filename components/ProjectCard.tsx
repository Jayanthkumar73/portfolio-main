import React, { useRef } from 'react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
}

const accentMap: Record<Project['color'], { text: string; glow: string; from: string }> = {
  cyan: { text: 'text-neon-cyan', glow: 'group-hover:shadow-neon-cyan/20', from: 'from-neon-cyan/20' },
  purple: { text: 'text-neon-purple', glow: 'group-hover:shadow-neon-purple/20', from: 'from-neon-purple/20' },
  blue: { text: 'text-neon-blue', glow: 'group-hover:shadow-neon-blue/20', from: 'from-neon-blue/20' },
};

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const accent = accentMap[project.color];
  const hasDemo = project.demoUrl && project.demoUrl !== '#';

  // Lightweight 3D tilt on pointer move
  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-6px)`;
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (el) el.style.transform = '';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`glow-border glass-card rounded-2xl overflow-hidden group transition-all duration-300 hover:shadow-2xl ${accent.glow} h-full flex flex-col will-change-transform`}
      style={{ transition: 'transform 0.2s ease-out, box-shadow 0.3s ease' }}
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${accent.from} via-transparent to-transparent`}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>

        {/* Hover overlay actions */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
          <div className="flex gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            {hasDemo && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-neon-cyan transition-colors"
              >
                Live Demo
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2 glass-panel text-white text-sm font-bold rounded-full hover:bg-white/20 transition-colors"
              >
                Code
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 flex-grow flex flex-col">
        <h3 className={`font-orbitron text-xl font-bold mb-3 text-gray-900 dark:text-white group-hover:${accent.text} transition-colors`}>
          {project.title}
        </h3>
        <p className="text-gray-700 dark:text-gray-400 mb-5 text-sm font-outfit leading-relaxed flex-grow">
          {project.description}
        </p>
        <div className="flex flex-wrap gap-2 mt-auto">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-1 text-[11px] font-bold rounded-full border border-gray-300 dark:border-white/10 text-gray-700 dark:text-gray-300 bg-white/40 dark:bg-white/5 uppercase tracking-wider"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
