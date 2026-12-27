import React, { useEffect, useRef } from 'react';
import { achievements, certifications, education, experience, person } from '../data/profile';
import './journey.css';

const firstYear = (text: string) => text.match(/\d{4}/)?.[0] ?? text;

/** Draws the rail as you scroll and lights each entry when the line reaches it. */
function useDrawnRail() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = ref.current;
    // Without this effect (or with reduced motion) everything is already drawn and lit.
    if (!rail || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const entries = Array.from(rail.querySelectorAll<HTMLElement>('.journey-entry'));
    let frame = 0;

    const draw = () => {
      frame = 0;
      const box = rail.getBoundingClientRect();
      const reach = Math.min(Math.max(window.innerHeight * 0.7 - box.top, 0), box.height);
      rail.style.setProperty('--journey-fill', String(box.height ? reach / box.height : 1));
      for (const entry of entries) {
        const top = entry.getBoundingClientRect().top - box.top;
        entry.classList.toggle('journey-reached', reach > top + 24);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    draw();
    rail.classList.add('journey-armed');
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      rail.classList.remove('journey-armed');
    };
  }, []);

  return ref;
}

export const Journey: React.FC = () => {
  const railRef = useDrawnRail();

  return (
    <section id="journey" className="section">
      <div className="wrap">
        <h2 className="section-title">About me</h2>
        <p className="journey-summary">{person.summary}</p>

        <div className="journey-rail" ref={railRef}>
          <span className="journey-spark" aria-hidden="true" />

          <h3 className="journey-heading">Experience</h3>
          <ol className="journey-list">
            {experience.map((job) => {
              const current = job.end === 'Present';
              return (
                <li
                  key={`${job.company}-${job.start}`}
                  className={`journey-entry${current ? ' journey-current' : ''}`}
                >
                  <div className="journey-when">
                    <span className="journey-year" aria-hidden="true">{firstYear(job.start)}</span>
                    <span className="journey-range">{job.start} – {job.end}</span>
                  </div>
                  <div className="journey-body">
                    {current && <p className="journey-now">Where I work now</p>}
                    <h4 className="journey-company">{job.company}</h4>
                    <p className="journey-role">{job.role}</p>
                    <ul className="journey-points">
                      {job.points.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                    {job.stack.length > 0 && (
                      <ul className="journey-stack" aria-label="Tools used">
                        {job.stack.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <h3 className="journey-heading">Education</h3>
          <ol className="journey-list">
            {education.map((school) => (
              <li key={school.title} className="journey-entry">
                <div className="journey-when">
                  <span className="journey-year" aria-hidden="true">{firstYear(school.years)}</span>
                  <span className="journey-range">{school.years}</span>
                </div>
                <div className="journey-body">
                  <h4 className="journey-school">{school.title}</h4>
                  <p>{school.place}</p>
                  <p className="journey-score">{school.score}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="journey-extras">
          <div>
            <h3 className="journey-heading">Certifications</h3>
            <ul className="journey-plain">
              {certifications.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div>
            <h3 className="journey-heading">Achievements</h3>
            <ul className="journey-plain">
              {achievements.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
