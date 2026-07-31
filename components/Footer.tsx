import React from 'react';

const socials = [
  {
    label: 'GitHub',
    href: 'https://github.com/Jayanthkumar73',
    icon: 'M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z',
    stroke: false,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/s-jayanth-kumar/',
    icon: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z',
    stroke: false,
  },
  {
    label: 'Email',
    href: 'mailto:s.jayanthkumr12@gmail.com',
    icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
    stroke: true,
  },
];

const navLinks = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Education', id: 'education' },
  { label: 'Projects', id: 'projects' },
  { label: 'Skills', id: 'skills' },
  { label: 'Contact', id: 'contact' },
];

export const Footer: React.FC = () => {
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer style={{ background: 'var(--bg-alt)', borderTop: '1px solid var(--border)' }}>
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">

          {/* Brand */}
          <div className="md:col-span-5">
            <div className="font-grotesk font-bold text-2xl mb-3" style={{ color: 'var(--text-1)' }}>
              jayanth<span style={{ color: 'var(--primary)' }}>.</span>dev
            </div>
            <p className="text-sm leading-relaxed mb-6 max-w-xs text-body-2">
              Full Stack Developer & Software Engineer building clean, intelligent web experiences.
            </p>

            {/* Current status */}
            <div className="inline-flex items-center gap-3 px-4 py-3 rounded-xl card">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'var(--accent)' }}></span>
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--accent)' }}></span>
              </span>
              <div>
                <div className="text-xs text-body-3">Currently working at</div>
                <div className="text-sm font-semibold font-grotesk" style={{ color: 'var(--text-1)' }}>NaviKenz</div>
              </div>
            </div>
          </div>

          {/* Nav links */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest mb-5 text-body-3"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              Navigate
            </h4>
            <div className="grid grid-cols-2 gap-y-3 gap-x-4">
              {navLinks.map((item) => (
                <a
                  key={item.label}
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className="text-sm transition-colors duration-200 text-body-2 hover:text-primary-accent w-fit"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          {/* Connect */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-widest mb-5 text-body-3"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              Connect
            </h4>

            <div className="flex gap-3 mb-5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  aria-label={s.label}
                  className="w-10 h-10 rounded-xl card flex items-center justify-center transition-all duration-200 text-body-2 hover:text-primary-accent hover-glow"
                >
                  <svg className="w-4 h-4" fill={s.stroke ? 'none' : 'currentColor'} stroke={s.stroke ? 'currentColor' : undefined} viewBox="0 0 24 24">
                    <path strokeLinecap={s.stroke ? 'round' : undefined} strokeLinejoin={s.stroke ? 'round' : undefined} strokeWidth={s.stroke ? 2 : undefined} d={s.icon} />
                  </svg>
                </a>
              ))}
            </div>

            <a
              href="mailto:s.jayanthkumr12@gmail.com"
              className="flex items-center gap-3 p-3 rounded-xl card hover-glow transition-all group"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: 'rgba(99,102,241,0.1)' }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'var(--primary)' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-body-3 mb-0.5">Email</div>
                <div className="text-xs font-medium truncate text-body-2">s.jayanthkumr12@gmail.com</div>
              </div>
              <svg className="w-4 h-4 ml-auto shrink-0 text-body-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4"
          style={{ borderTop: '1px solid var(--border)' }}>
          <p className="text-xs text-body-3">
            © {new Date().getFullYear()} Jayanth Kumar. Built with React.
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="btn-secondary text-xs"
            style={{ padding: '7px 16px' }}
          >
            Back to top
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
};
