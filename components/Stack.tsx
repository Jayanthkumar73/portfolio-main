import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { coursework, skillGroups } from '../data/profile';
import './stack.css';

const itemsOf = (group: string) => skillGroups.find((g) => g.group === group)?.items ?? [];

// The layers of an application, top to bottom. The last one is the foundation it is deployed on.
const layers = [
  {
    id: 'interface',
    name: 'Interface',
    note: 'What people see and click. I build these screens as web front ends, in React among others.',
    items: itemsOf('Front end'),
  },
  {
    id: 'services',
    name: 'APIs and services',
    note: 'REST APIs in Express with modular routes, and a small Flask app over yt-dlp.',
    items: itemsOf('Back end'),
  },
  {
    id: 'data',
    name: 'Data and data platforms',
    note: 'Mongoose schemas on MongoDB.',
    items: [...itemsOf('Data'), ...itemsOf('Cloud and data platforms').filter((t) => t !== 'Azure')],
  },
  {
    id: 'cloud',
    name: 'Cloud deployment',
    note: 'Where an application goes to run. I use Azure for deployment.',
    items: itemsOf('Cloud and data platforms').filter((t) => t === 'Azure'),
  },
];

const rails = [
  { id: 'languages', name: 'Languages', note: 'Not tied to one layer.', items: itemsOf('Languages') },
  { id: 'tools', name: 'Tools', note: 'Used around the whole build.', items: itemsOf('Tools') },
];

// A real combination: the asset management system.
const DEFAULT_TRACE = ['React', 'Express.js', 'MongoDB'];

type Pick = { tech: string } | { layer: string };
type Point = [number, number];

interface Geometry {
  width: number;
  height: number;
  trunkX: number;
  top: number;
  nodes: Record<string, { x: number; y: number; bus: number }>;
}

const same = (a: Pick | null, b: Pick) => JSON.stringify(a) === JSON.stringify(b);

/** Orthogonal polyline with rounded corners. */
function toPath(points: Point[], r = 7) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const next = points[i + 1];
    if (!next) {
      d += `L${x} ${y}`;
      break;
    }
    const prev = points[i - 1];
    const a = Math.hypot(x - prev[0], y - prev[1]);
    const b = Math.hypot(next[0] - x, next[1] - y);
    const k = Math.min(r, a / 2, b / 2);
    if (!k) continue;
    d += `L${x - ((x - prev[0]) / a) * k} ${y - ((y - prev[1]) / a) * k}`;
    d += `Q${x} ${y} ${x + ((next[0] - x) / b) * k} ${y + ((next[1] - y) / b) * k}`;
  }
  return d;
}

/** The way from the request terminal to each stop in turn, returning to the trunk in between. */
function routeThrough(g: Geometry, stops: string[]) {
  const points: Point[] = [[g.trunkX, g.top]];
  const tips: { tech: string; index: number }[] = [];
  stops.forEach((tech, i) => {
    const n = g.nodes[tech];
    if (!n) return;
    points.push([g.trunkX, n.bus], [n.x, n.bus], [n.x, n.y]);
    tips.push({ tech, index: points.length - 1 });
    if (i < stops.length - 1) points.push([n.x, n.bus], [g.trunkX, n.bus]);
  });
  return { points, tips };
}

export const Stack: React.FC = () => {
  const [hover, setHover] = useState<Pick | null>(null);
  const [pinned, setPinned] = useState<Pick | null>(null);
  const [geo, setGeo] = useState<Geometry | null>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLSpanElement>(null);
  const packetRef = useRef<SVGGElement>(null);
  const active = hover ?? pinned;

  // Wires are drawn from where the chips really are, so they follow wrapping and font loading.
  useLayoutEffect(() => {
    const diagram = diagramRef.current;
    if (!diagram) return;
    const measure = () => {
      const origin = diagram.getBoundingClientRect();
      const terminal = terminalRef.current!.getBoundingClientRect();
      const nodes: Geometry['nodes'] = {};
      diagram.querySelectorAll<HTMLElement>('[data-tech]').forEach((el) => {
        const r = el.getBoundingClientRect();
        const y = r.top - origin.top;
        nodes[el.dataset.tech!] = { x: r.left - origin.left + r.width / 2, y, bus: y - 11 };
      });
      setGeo({
        width: origin.width,
        height: origin.height,
        trunkX: terminal.left - origin.left + terminal.width / 2,
        top: terminal.top - origin.top + terminal.height / 2,
        nodes,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(diagram);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const trace = useMemo(() => {
    const layer = active && 'layer' in active ? layers.find((l) => l.id === active.layer) : undefined;
    const tech = active && 'tech' in active ? active.tech : undefined;
    const home = tech ? layers.find((l) => l.items.includes(tech)) : undefined;
    const cross = Boolean(tech && !home);
    const stops = layer ? layer.items : home ? [tech!] : cross ? [] : DEFAULT_TRACE;
    const lit = new Set(cross ? [tech!] : stops);

    let caption = `Tracing ${DEFAULT_TRACE.join(', then ')}: the path through my asset management system.`;
    if (layer) caption = `${layer.name}: ${layer.items.join(', ')}.`;
    else if (tech === 'Azure') caption = 'Azure sits under the other layers. I use it for deployment.';
    else if (home) caption = `${tech} sits in the ${home.name} layer.`;
    else if (cross) caption = `${tech} is cross-cutting, so the whole path lights up.`;
    return { stops, lit, cross, caption, layer: layer?.id ?? home?.id };
  }, [active]);

  const route = useMemo(() => {
    if (!geo) return null;
    if (trace.cross) {
      const last = layers[2].items.map((t) => geo.nodes[t]?.bus ?? 0);
      return { points: [[geo.trunkX, geo.top], [geo.trunkX, Math.max(...last)]] as Point[], tips: [] };
    }
    return routeThrough(geo, trace.stops);
  }, [geo, trace]);

  // The packet: down as a request, back up as a response. Runs only while on screen.
  useEffect(() => {
    const diagram = diagramRef.current;
    const group = packetRef.current;
    if (!diagram || !group || !route || route.points.length < 2) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dots = Array.from(group.children) as SVGCircleElement[];
    const lengths = [0];
    for (let i = 1; i < route.points.length; i++) {
      const [a, b] = [route.points[i - 1], route.points[i]];
      lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    const total = lengths[lengths.length - 1];
    if (!total) return;
    const at = (d: number): Point => {
      let i = 1;
      while (i < lengths.length - 1 && lengths[i] < d) i++;
      const t = Math.max(0, Math.min(1, (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1)));
      const [a, b] = [route.points[i - 1], route.points[i]];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };
    const chips = route.tips.map((tip) => ({
      el: diagram.querySelector<HTMLElement>(`[data-tech="${tip.tech}"]`),
      d: lengths[tip.index],
    }));
    const clear = () => chips.forEach((c) => c.el?.classList.remove('stack-hit'));

    let frame = 0;
    let start = 0;
    let visible = false;
    const speed = Math.max(380, total / 3);
    const step = (now: number) => {
      start ||= now;
      const gone = (((now - start) / 1000) * speed) % (total * 2 + 160);
      const back = gone > total;
      group.classList.toggle('stack-response', back);
      dots.forEach((dot, i) => {
        const travelled = gone - i * 9;
        const shown = travelled >= 0 && travelled <= total * 2;
        const [x, y] = at(travelled > total ? total * 2 - travelled : travelled);
        dot.setAttribute('cx', String(x));
        dot.setAttribute('cy', String(y));
        dot.style.opacity = shown ? String(1 - i / dots.length) : '0';
      });
      const here = back ? total * 2 - gone : gone;
      chips.forEach((c) => c.el?.classList.toggle('stack-hit', gone <= total * 2 && Math.abs(here - c.d) < 34));
      frame = requestAnimationFrame(step);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      const run = visible && !motion.matches && !document.hidden;
      group.style.display = run ? '' : 'none';
      if (run) frame = requestAnimationFrame(step);
      else clear();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(diagram);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      clear();
    };
  }, [route]);

  const handlers = (pick: Pick, parent: Pick | null = null) => ({
    'aria-pressed': same(pinned, pick),
    onClick: () => setPinned((p) => (same(p, pick) ? null : pick)),
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === 'mouse' && setHover(pick),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === 'mouse' && setHover(parent),
    onFocus: (e: React.FocusEvent<HTMLElement>) => e.currentTarget.matches(':focus-visible') && setHover(pick),
    onBlur: () => setHover(null),
  });

  const chip = (tech: string, parent: Pick | null = null, inDiagram = false) => (
    <li key={tech}>
      <button
        type="button"
        className={`stack-chip${trace.lit.has(tech) ? ' stack-lit' : ''}`}
        data-tech={inDiagram ? tech : undefined}
        {...handlers({ tech }, parent)}
      >
        {tech}
      </button>
    </li>
  );

  const wires = geo
    ? layers.flatMap((l) =>
        l.items.map((t) => ({ id: t, cloud: l.id === 'cloud', d: toPath(routeThrough(geo, [t]).points) })),
      )
    : [];

  return (
    <section
      id="stack"
      className="section"
      aria-labelledby="stack-title"
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        setPinned(null);
        setHover(null);
      }}
    >
      <div className="wrap">
        <h2 id="stack-title" className="section-title">What I work with</h2>
        <p className="stack-intro">
          How an application goes together, and what I use at each layer. Select a layer or a technology to trace it.
        </p>

        <div className="stack-system">
          <div ref={diagramRef} className="stack-diagram">
            {geo && (
              <svg className="stack-wires" width={geo.width} height={geo.height} aria-hidden="true">
                {wires.map((w) => (
                  <path key={w.id} d={w.d} className={w.cloud ? 'stack-wire stack-wire-deploy' : 'stack-wire'} />
                ))}
                {route && route.points.length > 1 && (
                  <path key={trace.caption} d={toPath(route.points)} className="stack-route" pathLength={1} />
                )}
                <g ref={packetRef} className="stack-packet" style={{ display: 'none' }}>
                  {[5, 4, 3.4, 2.8, 2.2, 1.6].map((r) => <circle key={r} r={r} />)}
                </g>
              </svg>
            )}

            <p className="stack-terminal">
              <span ref={terminalRef} aria-hidden="true" />
              Request from the browser
            </p>

            {layers.map((l) => (
              <div
                key={l.id}
                className={`stack-layer stack-layer-${l.id}${trace.layer === l.id ? ' stack-layer-on' : ''}`}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHover({ layer: l.id })}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
              >
                <div className="stack-layer-head">
                  <h3>
                    <button type="button" className="stack-layer-name" {...handlers({ layer: l.id })}>
                      {l.name}
                    </button>
                  </h3>
                  <p>{l.note}</p>
                </div>
                <ul className="stack-nodes">{l.items.map((t) => chip(t, { layer: l.id }, true))}</ul>
              </div>
            ))}
          </div>

          {rails.map((rail) => (
            <div key={rail.id} className={`stack-rail stack-rail-${rail.id}`}>
              <h3>{rail.name}</h3>
              <p>{rail.note}</p>
              <ul>{rail.items.map((t) => chip(t))}</ul>
            </div>
          ))}
        </div>

        <p className="stack-caption" aria-live={pinned ? 'polite' : 'off'}>{trace.caption}</p>

        <p className="stack-coursework">
          <span>Coursework behind it:</span> {coursework.join(', ')}.
        </p>
      </div>
    </section>
  );
};
