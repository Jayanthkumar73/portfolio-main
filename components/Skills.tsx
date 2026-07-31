import React, { useRef, useEffect, useState } from 'react';
import { ScrollReveal } from './ScrollReveal';

interface SkillItem {
  name: string;
  level: number;
  icon: string; // SVG path or short badge name
  description: string;
  tag: string;
}

interface SkillCategoryData {
  id: string;
  category: string;
  iconSvg: string;
  description: string;
  items: SkillItem[];
}

const skillCategoriesData: SkillCategoryData[] = [
  {
    id: 'frontend',
    category: 'Frontend Development',
    description: 'Crafting responsive, intuitive, and high-performance user interfaces.',
    iconSvg: 'M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm3 2a1 1 0 00-1 1v1a1 1 0 001 1h10a1 1 0 001-1V9a1 1 0 00-1-1H7z',
    items: [
      { name: 'React', level: 88, icon: '⚛️', tag: 'Core', description: 'Hooks, Context, State Management' },
      { name: 'TypeScript', level: 82, icon: '📘', tag: 'Typed', description: 'Interfaces, Generics, Type Safety' },
      { name: 'JavaScript', level: 90, icon: '🟨', tag: 'Language', description: 'ES6+, Async/Await, DOM' },
      { name: 'Next.js', level: 78, icon: '▲', tag: 'Framework', description: 'SSR, SSG, App Router' },
      { name: 'HTML5 / CSS3', level: 92, icon: '🌐', tag: 'Web', description: 'Flexbox, Grid, Responsive Design' },
    ],
  },
  {
    id: 'backend',
    category: 'Backend & APIs',
    description: 'Building robust microservices, REST APIs, and business logic.',
    iconSvg: 'M5 12h14M12 5l7 7-7 7',
    items: [
      { name: 'Node.js', level: 85, icon: '🟢', tag: 'Runtime', description: 'Async I/O, Event Loop, Modules' },
      { name: 'Express.js', level: 84, icon: '🚀', tag: 'Framework', description: 'Routing, Middleware, Controllers' },
      { name: 'RESTful APIs', level: 88, icon: '🔗', tag: 'Architecture', description: 'API Design, JSON, Auth' },
      { name: 'Python (Flask)', level: 80, icon: '🐍', tag: 'Backend', description: 'Microservices & API Endpoints' },
    ],
  },
  {
    id: 'database',
    category: 'Databases & Cloud',
    description: 'Structuring relational & NoSQL data stores with high efficiency.',
    iconSvg: 'M4 7c0 1.657 3.582 3 8 3s8-1.343 8-3-3.582-3-8-3-8 1.343-8 3zm0 0v10c0 1.657 3.582 3 8 3s8-1.343 8-3V7',
    items: [
      { name: 'MongoDB', level: 82, icon: '🍃', tag: 'NoSQL', description: 'Aggregation, Schema Design' },
      { name: 'MySQL', level: 84, icon: '🐬', tag: 'SQL', description: 'Queries, Joins, Indexing' },
      { name: 'Firebase', level: 90, icon: '🔥', tag: 'BaaS', description: 'Firestore, Auth, Realtime DB' },
    ],
  },
  {
    id: 'tools',
    category: 'Languages & Tools',
    description: 'Automation, version control, testing, and system programming.',
    iconSvg: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
    items: [
      { name: 'Python', level: 90, icon: '🐍', tag: 'Language', description: 'Scripting, Automation, ML' },
      { name: 'Java', level: 75, icon: '☕', tag: 'OOP', description: 'Data Structures, OOP Principles' },
      { name: 'Git & GitHub', level: 92, icon: '🌿', tag: 'VCS', description: 'Branching, PRs, Workflow' },
      { name: 'Selenium', level: 75, icon: '🤖', tag: 'Testing', description: 'Web Automation & Scraping' },
    ],
  },
];

export const Skills: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setInView(true);
          }
        });
      },
      { threshold: 0.15 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const filteredCategories = activeTab === 'all'
    ? skillCategoriesData
    : skillCategoriesData.filter(c => c.id === activeTab);

  return (
    <section id="skills" ref={sectionRef} className="py-24 px-6 relative z-10" style={{ background: 'var(--bg-alt)' }}>
      <div className="max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="section-label">Capabilities & Tech Stack</span>
              <h2 className="text-3xl md:text-4xl font-bold font-grotesk" style={{ color: 'var(--text-1)' }}>
                Skills & Experience
              </h2>
            </div>
            <p className="text-sm text-body-2 max-w-md">
              A breakdown of languages, frameworks, databases, and software engineering tools I use daily.
            </p>
          </div>
        </ScrollReveal>

        {/* Category Filter Pills */}
        <ScrollReveal delay={100}>
          <div className="flex flex-wrap gap-2 mb-10 pb-2 border-b border-theme">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                activeTab === 'all'
                  ? 'btn-primary'
                  : 'card text-body-2 hover:text-primary-accent'
              }`}
              style={activeTab !== 'all' ? { padding: '8px 16px' } : {}}
            >
              All Skills ({skillCategoriesData.reduce((acc, c) => acc + c.items.length, 0)})
            </button>
            {skillCategoriesData.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider transition-all duration-200 ${
                  activeTab === cat.id
                    ? 'btn-primary'
                    : 'card text-body-2 hover:text-primary-accent'
                }`}
                style={activeTab !== cat.id ? { padding: '8px 16px' } : {}}
              >
                {cat.category} ({cat.items.length})
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Skill Category Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredCategories.map((group, groupIdx) => (
            <ScrollReveal key={group.id} delay={(groupIdx % 2) * 120}>
              <div className="card p-7 h-full flex flex-col hover-glow transition-all duration-300">
                
                {/* Header */}
                <div className="flex items-start justify-between mb-6 pb-4 border-b border-theme">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--primary)' }}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={group.iconSvg} />
                        </svg>
                      </span>
                      <h3 className="font-grotesk font-bold text-lg" style={{ color: 'var(--text-1)' }}>
                        {group.category}
                      </h3>
                    </div>
                    <p className="text-xs text-body-3 mt-1 leading-relaxed">
                      {group.description}
                    </p>
                  </div>
                  <span className="badge" style={{ fontSize: '11px' }}>
                    {group.items.length} items
                  </span>
                </div>

                {/* Items */}
                <div className="space-y-4 flex-grow">
                  {group.items.map((item, itemIdx) => {
                    const isHovered = hoveredSkill === item.name;
                    return (
                      <div
                        key={item.name}
                        onMouseEnter={() => setHoveredSkill(item.name)}
                        onMouseLeave={() => setHoveredSkill(null)}
                        className="p-3.5 rounded-xl card-alt transition-all duration-200 hover:scale-[1.01]"
                        style={{
                          borderColor: isHovered ? 'var(--primary)' : 'var(--border)',
                          boxShadow: isHovered ? 'var(--shadow)' : 'none',
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2.5">
                            <span className="text-base select-none">{item.icon}</span>
                            <span className="font-medium text-sm font-grotesk" style={{ color: 'var(--text-1)' }}>
                              {item.name}
                            </span>
                            <span className="tag" style={{ fontSize: '10px', padding: '1px 6px' }}>
                              {item.tag}
                            </span>
                          </div>
                          <span
                            className="font-mono text-xs font-semibold"
                            style={{ color: 'var(--primary)' }}
                          >
                            {item.level}%
                          </span>
                        </div>

                        {/* Animated Double-Layer Progress Bar */}
                        <div className="w-full h-2 rounded-full overflow-hidden relative" style={{ background: 'var(--border)' }}>
                          <div
                            className="h-full rounded-full transition-all duration-1000 ease-out relative"
                            style={{
                              width: inView ? `${item.level}%` : '0%',
                              transitionDelay: `${itemIdx * 90 + groupIdx * 100}ms`,
                              background: 'linear-gradient(90deg, var(--primary), #a78bfa)',
                            }}
                          >
                            {/* Shimmer line effect on hover */}
                            {isHovered && (
                              <div className="absolute inset-0 bg-white/30 animate-pulse" />
                            )}
                          </div>
                        </div>

                        {/* Subtext description on hover or default subtle */}
                        <div className="text-[11px] text-body-3 mt-1.5 flex justify-between">
                          <span>{item.description}</span>
                          {isHovered && (
                            <span className="font-mono text-[10px]" style={{ color: 'var(--primary)' }}>
                              Proficient
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
