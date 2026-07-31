import React from 'react';
import { ScrollReveal } from './ScrollReveal';

const skillChips = ['React', 'TypeScript', 'Node.js', 'Express', 'Python', 'Firebase'];

export const About: React.FC = () => {
  return (
    <section id="about" className="py-24 px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="mb-14">
            <span className="section-label">About Me</span>
            <h2 className="text-3xl md:text-4xl font-bold font-grotesk" style={{ color: 'var(--text-1)' }}>
              Who I am
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Left — Profile */}
          <ScrollReveal>
            <div className="card p-8 hover-glow">
              {/* Profile Photo */}
              <div className="flex justify-center mb-8">
                <div className="relative w-36 h-36 md:w-40 md:h-40">
                  <div
                    className="absolute -inset-1 rounded-full animate-spin-slow"
                    style={{
                      background: 'conic-gradient(from 0deg, var(--primary), #a78bfa, var(--primary))',
                      opacity: 0.6,
                    }}
                  />
                  <img
                    src="/image1.jpeg"
                    alt="Jayanth Kumar"
                    className="relative w-full h-full object-cover rounded-full"
                    style={{ border: '3px solid var(--card)' }}
                  />
                </div>
              </div>

              <h3 className="font-grotesk font-bold text-xl mb-1 text-center" style={{ color: 'var(--text-1)' }}>
                Jayanth Kumar
              </h3>
              <p className="text-sm text-center mb-6 text-body-3" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                Software Engineer Intern @ NaviKenz
              </p>

              <div className="space-y-3 text-body-2 leading-relaxed text-sm">
                <p>
                  B.Tech CSE graduate from{' '}
                  <strong style={{ color: 'var(--text-1)' }}>SRM University AP</strong>{' '}
                  (May 2026), with a passion for building elegant software that solves real problems.
                </p>
                <p>
                  I specialize in modern web technologies and I'm always learning what's next.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="card-alt p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold font-grotesk text-gradient">3+</div>
                  <div className="text-xs mt-1 text-body-3 uppercase tracking-wider">Projects</div>
                </div>
                <div className="card-alt p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold font-grotesk" style={{ color: 'var(--accent)' }}>2026</div>
                  <div className="text-xs mt-1 text-body-3 uppercase tracking-wider">Graduate</div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right — Skills + Status */}
          <ScrollReveal delay={150}>
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold mb-4 text-body-3 uppercase tracking-wider"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  Core Technologies
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {skillChips.map((skill) => (
                    <div
                      key={skill}
                      className="card p-4 rounded-xl flex items-center justify-center hover-glow cursor-default"
                    >
                      <span className="text-sm font-semibold font-grotesk" style={{ color: 'var(--text-1)' }}>
                        {skill}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Current Status */}
              <div className="card p-5 rounded-xl">
                <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-1)' }}>
                  Current Status
                </h3>
                <div className="flex items-center gap-3">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'var(--accent)' }}></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: 'var(--accent)' }}></span>
                  </span>
                  <p className="text-sm text-body-2">
                    Software Engineer Intern at <strong style={{ color: 'var(--text-1)' }}>NaviKenz</strong>
                  </p>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3">
                <a
                  href="#contact"
                  onClick={(e) => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }}
                  className="btn-primary"
                >
                  Let's Talk
                </a>
                <a
                  href="https://github.com/Jayanthkumar73"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  GitHub
                </a>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
