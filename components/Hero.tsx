import React, { useState, useEffect } from 'react';
import { ScrollReveal } from './ScrollReveal';

export const Hero: React.FC = () => {
  const roles = [
    'Software Engineer',
    'Full Stack Developer',
    'ML Enthusiast',
    'UI/UX Designer',
    'Problem Solver',
  ];
  const [roleIndex, setRoleIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setRoleIndex((prev) => (prev + 1) % roles.length);
        setVisible(true);
      }, 350);
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center px-6 pt-28 pb-16">
      <div className="max-w-4xl mx-auto text-center z-10 flex flex-col items-center">

        <ScrollReveal>
          {/* Status badge */}
          <div className="badge badge-green mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'var(--accent)' }}></span>
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--accent)' }}></span>
            </span>
            Software Engineer @ NaviKenz
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <p className="text-sm font-medium mb-3 text-body-2" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            Hello, I'm
          </p>
          <h1
            className="font-grotesk font-bold mb-6 tracking-tight leading-none"
            style={{ fontSize: 'clamp(2.5rem, 8vw, 5rem)', color: 'var(--text-1)' }}
          >
            Jayanth{' '}
            <span className="text-gradient">Kumar</span>
          </h1>
        </ScrollReveal>

        <ScrollReveal delay={200}>
          <div className="flex items-center justify-center gap-3 h-12 mb-8">
            <span style={{ color: 'var(--primary)', fontFamily: 'JetBrains Mono, monospace', fontSize: '1.25rem' }}>{'<'}</span>
            <span
              className="font-grotesk font-semibold text-xl md:text-2xl"
              style={{
                color: 'var(--text-2)',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(6px)',
                transition: 'opacity 0.35s ease, transform 0.35s ease',
                whiteSpace: 'nowrap',
              }}
            >
              {roles[roleIndex]}
            </span>
            <span style={{ color: 'var(--primary)', fontFamily: 'JetBrains Mono, monospace', fontSize: '1.25rem' }}>{'/>'}</span>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={300}>
          <p className="text-base md:text-lg mb-10 max-w-xl mx-auto leading-relaxed text-body-2">
            I build clean, high-performance web applications. Currently crafting software at{' '}
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>NaviKenz</span>.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={400}>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <a href="#projects" onClick={(e) => scrollTo(e, 'projects')} className="btn-primary min-w-[160px] justify-center">
              View Work
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
            <a href="#contact" onClick={(e) => scrollTo(e, 'contact')} className="btn-secondary min-w-[160px] justify-center">
              Get in Touch
            </a>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={500}>
          <div className="mt-16 flex flex-wrap justify-center gap-10 sm:gap-16">
            {[
              { value: '3+', label: 'Projects' },
              { value: '10+', label: 'Technologies' },
              { value: '1', label: 'Job' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold font-grotesk text-gradient">{stat.value}</div>
                <div className="text-xs uppercase tracking-widest mt-1 text-body-3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>

      {/* Scroll cue */}
      <a
        href="#about"
        onClick={(e) => scrollTo(e, 'about')}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-body-3 hover:text-primary-accent transition-colors"
      >
        <span className="text-[10px] uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>Scroll</span>
        <span className="w-5 h-8 rounded-full border-2 border-current flex justify-center pt-1">
          <span className="w-0.5 h-1.5 rounded-full bg-current animate-bounce"></span>
        </span>
      </a>
    </section>
  );
};
