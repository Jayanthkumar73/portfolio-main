import React, { useState, useEffect } from 'react';

interface NavbarProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const RESUME_URL = 'https://drive.google.com/file/d/1Aiinn9XWRQK9hLq0VYz7pZgWdCoCYt2O/view?usp=sharing';

export const Navbar: React.FC<NavbarProps> = ({ isDarkMode, toggleTheme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');

  const navItems = ['Home', 'About', 'Education', 'Projects', 'Skills', 'Contact'];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = navItems.map((i) => i.toLowerCase());
    const observer = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }); },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setIsOpen(false);
  };

  return (
    <nav className="fixed w-full z-50 top-0 px-4 sm:px-6 py-3">
      <div
        className={`navbar-glass rounded-2xl max-w-7xl mx-auto px-5 py-3 flex justify-between items-center transition-all duration-300 ${
          scrolled ? 'shadow-md' : ''
        }`}
        style={scrolled ? { boxShadow: 'var(--shadow-md)' } : {}}
      >
        {/* Logo */}
        <div
          className="font-grotesk font-bold text-xl tracking-tight cursor-pointer select-none"
          style={{ color: 'var(--text-1)' }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          jayanth<span style={{ color: 'var(--primary)' }}>.</span>dev
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const id = item.toLowerCase();
            const isActive = active === id;
            return (
              <a
                key={item}
                href={`#${id}`}
                onClick={(e) => handleNavClick(e, id)}
                className="relative px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200"
                style={{
                  color: isActive ? 'var(--primary)' : 'var(--text-2)',
                  background: isActive ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                }}
              >
                {item}
              </a>
            );
          })}

          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-3 btn-primary"
            style={{ padding: '7px 16px', fontSize: '13px' }}
          >
            Résumé
          </a>

          <button
            onClick={toggleTheme}
            className="ml-2 p-2 rounded-lg transition-colors duration-200"
            style={{ color: 'var(--text-2)' }}
            aria-label="Toggle Theme"
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--card-alt)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            {isDarkMode ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile controls */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg transition-colors"
            style={{ color: 'var(--text-2)' }}
            aria-label="Toggle Theme"
          >
            {isDarkMode ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1"
            style={{ color: 'var(--text-1)' }}
            aria-label="Toggle Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden absolute top-20 left-4 right-4 animate-slide-down">
          <div className="navbar-glass rounded-2xl p-5 flex flex-col gap-2" style={{ boxShadow: 'var(--shadow-md)' }}>
            {navItems.map((item) => {
              const id = item.toLowerCase();
              return (
                <a
                  key={item}
                  href={`#${id}`}
                  onClick={(e) => handleNavClick(e, id)}
                  className="px-4 py-3 rounded-xl text-base font-medium transition-colors"
                  style={{
                    color: active === id ? 'var(--primary)' : 'var(--text-1)',
                    background: active === id ? 'rgba(99,102,241,0.08)' : 'transparent',
                  }}
                >
                  {item}
                </a>
              );
            })}
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-2 justify-center"
            >
              View Résumé
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};
