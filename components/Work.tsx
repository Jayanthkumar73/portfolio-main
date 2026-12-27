import React, { useEffect, useRef, useState } from 'react';
import { projects, type Project } from '../data/profile';
import { SceneCanvas } from './work/SceneCanvas';
import './work.css';

type Filter = 'All' | Project['kind'];

const filters: Filter[] = ['All', ...Array.from(new Set(projects.map((p) => p.kind)))];
const NARROW = '(max-width: 899px)';

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);
  useEffect(() => {
    const query = window.matchMedia(NARROW);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return narrow;
}

const Stage: React.FC<{ project: Project }> = ({ project }) => (
  <div className="work-stage" id="work-stage">
    <div className="work-stage-body" key={project.id}>
      <figure className="work-figure">
        <SceneCanvas id={project.id} />
        <figcaption>An illustration of the idea, not a screenshot.</figcaption>
      </figure>
      <h3 className="work-name">{project.name}</h3>
      <p className="work-blurb">{project.blurb}</p>
      <ul className="work-details">
        {project.details.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {project.stack.length > 0 && <p className="work-stack">Built with {project.stack.join(', ')}.</p>}
      {(project.live || project.repo) && (
        <div className="work-links">
          {project.live && (
            <a className="btn btn-signal" href={project.live} target="_blank" rel="noreferrer">
              Open live site
            </a>
          )}
          {project.repo && (
            <a className="btn" href={project.repo} target="_blank" rel="noreferrer">
              View source
            </a>
          )}
        </div>
      )}
    </div>
  </div>
);

export const Work: React.FC = () => {
  const [filter, setFilter] = useState<Filter>('All');
  const [activeId, setActiveId] = useState<string | null>(projects[0]?.id ?? null);
  const narrow = useNarrow();
  const hoverTimer = useRef(0);

  const shown = projects.filter((p) => filter === 'All' || p.kind === filter);
  const current = shown.find((p) => p.id === activeId) ?? shown[0];

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const pickFilter = (next: Filter) => {
    setFilter(next);
    const first = projects.find((p) => next === 'All' || p.kind === next);
    setActiveId(first?.id ?? null);
  };

  const select = (id: string) => {
    window.clearTimeout(hoverTimer.current);
    setActiveId((prev) => (narrow && prev === id ? null : id));
  };

  // A short delay so that sweeping the pointer across the list does not flicker the stage.
  const hover = (e: React.PointerEvent, id: string) => {
    if (narrow || e.pointerType !== 'mouse') return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setActiveId(id), 110);
  };

  return (
    <section id="work" className="section work-section">
      <div className="wrap">
        <h2 className="section-title">Things I have built</h2>

        <div className="work-filters" role="group" aria-label="Filter projects by kind">
          {filters.map((f) => (
            <button key={f} type="button" className="work-filter" aria-pressed={filter === f} onClick={() => pickFilter(f)}>
              {f}
            </button>
          ))}
        </div>

        <div className="work-layout">
          <ul className="work-index">
            {shown.map((p) => {
              const on = narrow ? p.id === activeId : p.id === current?.id;
              return (
                <li key={p.id} className={on ? 'work-item work-on' : 'work-item'}>
                  <button
                    type="button"
                    className="work-pick"
                    aria-expanded={narrow ? on : undefined}
                    aria-current={!narrow && on ? 'true' : undefined}
                    aria-controls={on ? 'work-stage' : undefined}
                    onClick={() => select(p.id)}
                    onFocus={() => !narrow && setActiveId(p.id)}
                    onPointerEnter={(e) => hover(e, p.id)}
                    onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
                  >
                    <span className="work-title">{p.name}</span>
                    <span className="work-kind">{p.kind}</span>
                  </button>
                  {narrow && on && <Stage project={p} />}
                </li>
              );
            })}
          </ul>
          {!narrow && current && (
            <div className="work-side">
              <Stage project={current} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
