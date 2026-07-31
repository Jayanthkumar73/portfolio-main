import React from 'react';
import { Project } from '../types';
import { ScrollReveal } from './ScrollReveal';

const projects: Project[] = [
  {
    id: '1',
    title: 'Asset Management System',
    description: 'A comprehensive solution to efficiently track and manage organizational assets, featuring assignment tracking, categorization, and history logging.',
    techStack: ['React', 'Node.js', 'MongoDB', 'Express'],
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop',
    demoUrl: 'https://asset-management-azure-two.vercel.app/',
    repoUrl: 'https://github.com/Jayanthkumar73/Asset-Management',
    color: 'cyan'
  },
  {
    id: '2',
    title: 'Prompt Perfect Extension',
    description: 'A browser extension that supercharges AI interactions — automatically refines and structures your prompts for ChatGPT, Gemini, and Claude to get smarter responses.',
    techStack: ['JavaScript', 'Chrome API', 'HTML', 'CSS'],
    image: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?q=80&w=2032&auto=format&fit=crop',
    demoUrl: '#',
    repoUrl: 'https://github.com/Jayanthkumar73',
    color: 'purple'
  },
  {
    id: '3',
    title: 'YouTube Video Downloader',
    description: 'A fast tool that lets you download YouTube videos in multiple formats and quality levels — from HD video to audio-only, with a clean interface.',
    techStack: ['Python', 'yt-dlp', 'Flask', 'HTML/CSS'],
    image: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?q=80&w=2074&auto=format&fit=crop',
    demoUrl: '#',
    repoUrl: 'https://github.com/Jayanthkumar73',
    color: 'blue'
  },
];

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  const hasDemo = project.demoUrl && project.demoUrl !== '#';

  return (
    <div className="card hover-glow overflow-hidden flex flex-col h-full">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 img-overlay" />

        {/* Hover actions */}
        <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 hover:opacity-100 transition-opacity duration-200"
          style={{ background: 'rgba(15,17,23,0.5)', backdropFilter: 'blur(4px)' }}>
          {hasDemo && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
              style={{ padding: '8px 16px', fontSize: '13px' }}
            >
              Live Demo
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ padding: '8px 16px', fontSize: '13px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }}
            >
              Code
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-grow flex flex-col">
        <h3 className="font-grotesk font-bold text-base mb-2" style={{ color: 'var(--text-1)' }}>
          {project.title}
        </h3>
        <p className="text-sm leading-relaxed mb-4 flex-grow text-body-2">
          {project.description}
        </p>
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {project.techStack.map((tech) => (
            <span key={tech} className="tag">{tech}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SelectedWorks: React.FC = () => {
  return (
    <section id="projects" className="py-24 px-6 relative z-10">
      <div className="max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-14 gap-4">
            <div>
              <span className="section-label">Portfolio</span>
              <h2 className="text-3xl md:text-4xl font-bold font-grotesk" style={{ color: 'var(--text-1)' }}>
                Featured Projects
              </h2>
            </div>
            <p className="text-sm text-body-2 md:text-right max-w-sm">
              Applying modern technology to solve real-world problems.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <ScrollReveal key={project.id} delay={(index % 3) * 100}>
              <ProjectCard project={project} />
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delay={200}>
          <div className="mt-12 text-center">
            <a
              href="https://github.com/Jayanthkumar73"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary inline-flex"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              View all on GitHub
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};