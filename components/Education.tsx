import React from 'react';
import { ScrollReveal } from './ScrollReveal';

const focusAreas = ['Full Stack Dev', 'Machine Learning', 'Database Design', 'Software Engineering'];

export const Education: React.FC = () => {
  return (
    <section id="education" className="py-24 px-6 relative z-10" style={{ background: 'var(--bg-alt)' }}>
      <div className="max-w-4xl mx-auto">
        <ScrollReveal>
          <div className="mb-14">
            <span className="section-label">Journey</span>
            <h2 className="text-3xl md:text-4xl font-bold font-grotesk" style={{ color: 'var(--text-1)' }}>
              Education & Experience
            </h2>
          </div>
        </ScrollReveal>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-5 top-2 bottom-2 w-0.5 timeline-line md:left-1/2 md:-translate-x-0.5" />

          {/* Education */}
          <ScrollReveal>
            <div className="relative flex mb-10 pl-14 md:pl-0 md:pr-[calc(50%+2rem)]">
              {/* Dot */}
              <span className="absolute left-[14px] md:left-1/2 md:-translate-x-1/2 top-6 w-3 h-3 rounded-full timeline-dot-primary z-10" />

              <div className="card p-7 w-full hover-glow">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="badge">2022 — May 2026</span>
                  <span className="badge badge-green">✓ Graduated</span>
                </div>
                <h3 className="font-grotesk font-bold text-lg mb-1" style={{ color: 'var(--text-1)' }}>
                  B.Tech — Computer Science & Engineering
                </h3>
                <p className="text-sm font-medium mb-4" style={{ color: 'var(--primary)' }}>
                  SRM University AP, Andhra Pradesh
                </p>
                <p className="text-sm leading-relaxed mb-5 text-body-2">
                  Built a strong foundation in CS principles, specializing in full-stack development and modern web architectures. Graduated May 2026.
                </p>
                <div className="flex flex-wrap gap-2">
                  {focusAreas.map((f) => <span key={f} className="tag">{f}</span>)}
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Work Experience */}
          <ScrollReveal delay={150}>
            <div className="relative flex mb-10 pl-14 md:pl-[calc(50%+2rem)]">
              {/* Dot */}
              <span className="absolute left-[14px] md:left-1/2 md:-translate-x-1/2 top-6 w-3 h-3 rounded-full timeline-dot-accent z-10" />

              <div className="card p-7 w-full hover-glow">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="badge">2026 — Present</span>
                  <span className="badge badge-green flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'var(--accent)' }}></span>
                      <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--accent)' }}></span>
                    </span>
                    Active
                  </span>
                </div>
                <h3 className="font-grotesk font-bold text-lg mb-1" style={{ color: 'var(--text-1)' }}>
                  Software Engineer Intern
                </h3>
                <p className="text-sm font-medium mb-4" style={{ color: 'var(--accent)' }}>
                  NaviKenz
                </p>
                <p className="text-sm leading-relaxed mb-5 text-body-2">
                  Working as a Software Engineer Intern, contributing to real-world software development, building scalable solutions and collaborating with cross-functional teams.
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Software Engineering', 'Team Collaboration', 'Agile'].map((s) => (
                    <span key={s} className="tag">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
