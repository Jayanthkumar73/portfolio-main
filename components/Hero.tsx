import React, { useEffect, useRef } from 'react';
import { person } from '../data/profile';
import './hero.css';

const REDUCED = '(prefers-reduced-motion: reduce)';

/** Letters widen and get heavier as the pointer gets close. */
function useProximityName(ref: React.RefObject<HTMLHeadingElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia(REDUCED).matches) return;
    const letters = Array.from(root.querySelectorAll<HTMLElement>('.hero-letter'));
    let centres: { x: number; y: number }[] | null = null;
    let frame = 0;
    let px = -9999;
    let py = -9999;

    const apply = () => {
      frame = 0;
      // Measured at rest and cached, so widening a letter doesn't move its own target.
      centres ??= letters.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 + window.scrollX, y: r.top + r.height / 2 + window.scrollY };
      });
      letters.forEach((el, i) => {
        const d = Math.hypot(centres![i].x - px, centres![i].y - py);
        const t = Math.max(0, 1 - d / 220) ** 2;
        el.style.fontVariationSettings = t > 0.005 ? `"wdth" ${(108 + 34 * t).toFixed(1)}, "wght" ${Math.round(760 + 140 * t)}` : '';
      });
    };
    const queue = () => { frame ||= requestAnimationFrame(apply); };
    const move = (e: PointerEvent) => { px = e.pageX; py = e.pageY; queue(); };
    const leave = () => { px = py = -9999; queue(); };
    const remeasure = () => {
      letters.forEach((el) => { el.style.fontVariationSettings = ''; });
      centres = null;
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointercancel', leave);
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('resize', remeasure);
    document.fonts?.ready.then(remeasure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointercancel', leave);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('resize', remeasure);
    };
  }, [ref]);
}

export const Hero: React.FC = () => {
  const nameRef = useRef<HTMLHeadingElement>(null);
  useProximityName(nameRef);

  return (
    <section id="home" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-text">
          <h1 ref={nameRef} className="hero-name" aria-label={person.name}>
            {person.name.split(' ').map((word) => (
              <span key={word} className="hero-word" aria-hidden="true">
                {Array.from(word).map((ch, i) => (
                  <span key={i} className="hero-letter">{ch}</span>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero-intro">
            I’m a full-time developer at {person.company}. I build
            full-stack web apps and machine learning projects.
          </p>
          <div className="hero-actions">
            <a className="btn btn-signal" href="#work">See my work</a>
            <a className="btn" href="#contact">Get in touch</a>
          </div>
          <div className="hero-links">
            <a href={person.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
        <figure className="hero-portrait">
          <img
            className="hero-photo"
            src={person.photo}
            alt={`${person.name} in a grey blazer and black shirt`}
            width={840}
            height={1030}
          />
          <ul className="hero-tags" aria-label="Some of what I work with">
            <li>React</li>
            <li>Azure</li>
            <li>Databricks</li>
          </ul>
        </figure>
      </div>
    </section>
  );
};
