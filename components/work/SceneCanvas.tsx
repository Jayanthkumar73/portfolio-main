import React, { useEffect, useRef } from 'react';
import { scenes, type Colors } from './scenes';

const readColors = (): Colors => {
  const s = getComputedStyle(document.documentElement);
  const v = (name: string) => s.getPropertyValue(name).trim();
  return {
    ink: v('--ink'),
    ink2: v('--ink-2'),
    line: v('--line'),
    paper: v('--paper'),
    mist: v('--mist'),
    signal: v('--signal'),
    ice: v('--ice'),
    onSignal: v('--on-signal'),
  };
};

export const SceneCanvas: React.FC<{ id: string }> = ({ id }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext('2d');
    const scene = scenes[id];
    if (!canvas || !g || !scene) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let colors = readColors();
    let w = 0;
    let h = 0;
    let t = 0;
    let last = 0;
    let frame = 0;
    let visible = false;

    const paint = () => {
      if (!w || !h) return;
      g.clearRect(0, 0, w, h);
      scene.draw(g, w, h, motion.matches ? scene.still : t, colors);
    };

    const tick = (now: number) => {
      t += last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
      else paint();
    };

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    });
    resize.observe(canvas);

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    seen.observe(canvas);

    const theme = new MutationObserver(() => {
      colors = readColors();
      paint();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    document.fonts?.ready.then(paint);

    return () => {
      cancelAnimationFrame(frame);
      w = 0; // a late fonts.ready must not paint
      resize.disconnect();
      seen.disconnect();
      theme.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
    };
  }, [id]);

  return <canvas ref={ref} className="work-canvas" role="img" aria-label={scenes[id]?.label} />;
};
