// Small canvas illustrations, one per project. Each is a pure function of time,
// so a single frame works as the reduced-motion version. None of them show real data.

export interface Colors {
  ink: string;
  ink2: string;
  line: string;
  paper: string;
  mist: string;
  signal: string;
  ice: string;
  onSignal: string;
}

export interface Scene {
  label: string;
  still: number; // the moment shown when motion is reduced
  draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number, c: Colors) => void;
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function text(
  g: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  color: string,
  size = 13,
  align: CanvasTextAlign = 'center',
  weight = 500,
) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px 'Instrument Sans', system-ui, sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
}

function box(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string,
) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.5;
    g.stroke();
  }
}

function dot(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
}

/* Asset records circulate: in use, due for service, being serviced, back again. */
const assets: Scene = {
  label: 'Illustration of asset records moving from in use, to due for service, to being serviced, and back.',
  still: 2.2,
  draw(g, w, h, t, c) {
    const xs = [w * 0.17, w * 0.5, w * 0.83];
    const top = h * 0.2;
    const bw = Math.min(w * 0.27, 150);
    const bh = h * 0.42;
    ['In use', 'Service due', 'In service'].forEach((name, i) => {
      box(g, xs[i] - bw / 2, top, bw, bh, 6, undefined, i === 1 ? c.signal : c.line);
      text(g, name, xs[i], top - 14, c.mist);
    });

    // return path
    const base = top + bh;
    g.beginPath();
    g.moveTo(xs[2], base);
    g.bezierCurveTo(xs[2], h * 1.04, xs[0], h * 1.04, xs[0], base);
    g.setLineDash([4, 6]);
    g.lineDashOffset = -t * 18;
    g.strokeStyle = c.line;
    g.stroke();
    g.setLineDash([]);

    const cy = top + bh / 2;
    for (let i = 0; i < 7; i++) {
      const p = (t * 0.09 + i / 7) % 1;
      const slot = ((i % 3) - 1) * bh * 0.27;
      let x: number;
      let y = cy + slot;
      let color = c.ice;
      if (p < 0.25) x = xs[0];
      else if (p < 0.33) x = lerp(xs[0], xs[1], smooth((p - 0.25) / 0.08));
      else if (p < 0.52) {
        x = xs[1];
        color = c.signal;
      } else if (p < 0.6) {
        x = lerp(xs[1], xs[2], smooth((p - 0.52) / 0.08));
        color = c.signal;
      } else if (p < 0.8) {
        x = xs[2];
        color = c.paper;
      } else {
        const k = smooth((p - 0.8) / 0.2);
        const u = 1 - k;
        x = u * u * u * xs[2] + 3 * u * u * k * xs[2] + 3 * u * k * k * xs[0] + k * k * k * xs[0];
        y = lerp(cy + slot, base, Math.min(1, k * 5, u * 5)) + 3 * u * k * (h * 1.04 - base);
      }
      box(g, x - 13, y - 8, 26, 16, 3, c.ink, color);
      box(g, x - 8, y - 2, 11, 4, 1, color);
      dot(g, x + 7, y, 2, color);
      if (p >= 0.33 && p < 0.52) {
        const k = (t * 1.6) % 1;
        g.globalAlpha = 1 - k;
        box(g, x - 13 - k * 9, y - 8 - k * 9, 26 + k * 18, 16 + k * 18, 5, undefined, c.signal);
        g.globalAlpha = 1;
      }
    }
  },
};

/* A picture passes through residual blocks and one class lights up. */
const FACES: [string, string[]][] = [
  ['Cat', ['10000001', '11000011', '11111111', '10111101', '11111111', '11100111', '01111110', '00111100']],
  ['Dog', ['00111100', '11111111', '11111111', '11011011', '11111111', '10100101', '00111100', '00011000']],
  ['Rabbit', ['01100110', '01100110', '01100110', '01111110', '11011011', '11111111', '11100111', '01111110']],
];

const resnet: Scene = {
  label: 'Illustration of an animal picture passing through neural network layers until one class is chosen.',
  still: 2.6,
  draw(g, w, h, t, c) {
    const cycle = 3.6;
    const which = Math.floor(t / cycle) % FACES.length;
    const k = (t % cycle) / cycle;
    const cy = h * 0.5;
    const cell = Math.min(w * 0.026, 12);
    const imgW = cell * 8;
    const ix = 14;
    const reveal = smooth(k / 0.18);
    FACES[which][1].forEach((row, r) => {
      for (let col = 0; col < 8; col++) {
        const on = row[col] === '1';
        const seen = r < reveal * 8;
        box(g, ix + col * cell, cy - imgW / 2 + r * cell, cell - 1.5, cell - 1.5, 1.5, on && seen ? c.paper : c.ink2);
      }
    });

    const layers = [5, 6, 6, 4];
    const x0 = ix + imgW + w * 0.07;
    const x1 = w * 0.71;
    const front = lerp(x0 - 30, x1 + 30, clamp((k - 0.15) / 0.55));
    const pts = layers.map((n, i) => {
      const x = lerp(x0, x1, i / (layers.length - 1));
      return Array.from({ length: n }, (_, j) => ({ x, y: cy + (j - (n - 1) / 2) * h * 0.11 }));
    });

    for (let i = 0; i < pts.length - 1; i++) {
      pts[i].forEach((a, ai) =>
        pts[i + 1].forEach((b, bi) => {
          const hot = (ai * 7 + bi * 3 + which * 5 + i) % 6 === 0;
          const passed = clamp((front - a.x) / (b.x - a.x));
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.strokeStyle = c.line;
          g.lineWidth = 0.6;
          g.stroke();
          if (hot && passed > 0 && k < 0.92) {
            g.beginPath();
            g.moveTo(a.x, a.y);
            g.lineTo(lerp(a.x, b.x, passed), lerp(a.y, b.y, passed));
            g.strokeStyle = c.ice;
            g.lineWidth = 1.4;
            g.stroke();
          }
        }),
      );
    }

    // skip connections, the thing that makes it a ResNet
    for (let i = 0; i < 2; i++) {
      const a = pts[i][0].x;
      const b = pts[i + 1][0].x;
      g.beginPath();
      g.moveTo(a, cy - h * 0.3);
      g.quadraticCurveTo((a + b) / 2, cy - h * 0.55, b, cy - h * 0.3);
      g.strokeStyle = front > b ? c.signal : c.line;
      g.lineWidth = 1.6;
      g.stroke();
    }

    pts.forEach((col, i) =>
      col.forEach((p, j) => {
        const lit = front > p.x && (j * 5 + i * 3 + which * 2) % 3 !== 0 && k < 0.92;
        dot(g, p.x, p.y, 5, lit ? c.ice : c.ink);
        g.beginPath();
        g.arc(p.x, p.y, 5, 0, Math.PI * 2);
        g.strokeStyle = lit ? c.ice : c.mist;
        g.lineWidth = 1.2;
        g.stroke();
      }),
    );

    FACES.forEach(([name], i) => {
      const y = cy + (i - 1) * h * 0.18;
      const x = w * 0.77;
      const bw = w * 0.21;
      const win = i === which ? smooth((k - 0.66) / 0.14) * (1 - smooth((k - 0.93) / 0.07)) : 0;
      box(g, x, y - 13, bw, 26, 4, undefined, c.line);
      if (win > 0) {
        g.globalAlpha = win;
        box(g, x, y - 13, bw, 26, 4, c.signal);
        g.globalAlpha = 1;
      }
      text(g, name, x + bw / 2, y + 1, win > 0.5 ? c.onSignal : c.mist, 13, 'center', 600);
    });
  },
};

/* Example messages drop through a sorter into sad, neutral or happy. */
const TWEETS: [string, number][] = [
  ['we won the match!', 2],
  ['missed my bus', 0],
  ['lunch is at one', 1],
  ['best day ever', 2],
  ['phone died again', 0],
  ['reading a book', 1],
  ['so tired of rain', 0],
  ['loved that song', 2],
  ['class moved to lab', 1],
];

const tweets: Scene = {
  label: 'Illustration of short example messages being sorted into sad, neutral and happy.',
  still: 4.3,
  draw(g, w, h, t, c) {
    const xs = [w * 0.18, w * 0.5, w * 0.82];
    const bw = w * 0.29;
    const by = h - 62;
    const colors = [c.ice, c.mist, c.signal];
    ['Sad', 'Neutral', 'Happy'].forEach((name, i) => {
      g.beginPath();
      g.moveTo(xs[i] - bw / 2, by);
      g.lineTo(xs[i] - bw / 2, h - 30);
      g.lineTo(xs[i] + bw / 2, h - 30);
      g.lineTo(xs[i] + bw / 2, by);
      g.strokeStyle = colors[i];
      g.lineWidth = 2;
      g.stroke();
      text(g, name, xs[i], h - 14, c.paper, 14, 'center', 600);
    });

    const gate = h * 0.4;
    g.setLineDash([3, 5]);
    g.strokeStyle = c.line;
    g.beginPath();
    g.moveTo(10, gate);
    g.lineTo(w - 10, gate);
    g.stroke();
    g.setLineDash([]);

    const size = Math.max(11, Math.min(13, w / 34));
    for (let i = 0; i < 3; i++) {
      const shifted = t + i * 1.4;
      const n = Math.floor(shifted / 4.2);
      const [msg, bin] = TWEETS[(n * 3 + i) % TWEETS.length];
      const k = (shifted % 4.2) / 4.2;
      const x = lerp(w * 0.5, xs[bin], smooth((k - 0.4) / 0.35));
      const y = k < 0.4 ? lerp(-14, gate, smooth(k / 0.4)) : lerp(gate, h - 45, smooth((k - 0.4) / 0.45));
      const sorted = k >= 0.4;
      g.globalAlpha = 1 - smooth((k - 0.86) / 0.14);
      g.font = `500 ${size}px 'Instrument Sans', system-ui, sans-serif`;
      const tw = Math.min(g.measureText(msg).width + 18, w * 0.5);
      const cx = Math.max(tw / 2 + 2, Math.min(w - tw / 2 - 2, x));
      box(g, cx - tw / 2, y - 13, tw, 26, 13, c.ink2, sorted ? colors[bin] : c.line);
      text(g, msg, cx, y + 1, c.paper, size);
      g.globalAlpha = 1;
    }
  },
};

/* A rough prompt is typed, scanned, then rewritten. */
const ROUGH = 'make my resume better pls';
const CLEAR = [
  'Rewrite my resume for a developer role.',
  'Keep it to one page.',
  'Lead with the projects I shipped.',
  'Use plain, specific language.',
];

const prompt: Scene = {
  label: 'Illustration of a rough prompt being rewritten into a clearer one.',
  still: 7.5,
  draw(g, w, h, t, c) {
    const lt = t % 10;
    const size = Math.max(11, Math.min(15, w / 28));
    const pad = 16;
    g.globalAlpha = 1 - smooth((lt - 9.4) / 0.6);

    text(g, 'You typed', pad, 20, c.mist, 12, 'left');
    box(g, pad, 34, w - pad * 2, 40, 6, c.ink2, c.line);
    const typed = ROUGH.slice(0, Math.floor(clamp(lt / 1.8) * ROUGH.length));
    text(g, typed, pad + 14, 55, lt > 3 ? c.mist : c.paper, size, 'left');
    g.font = `500 ${size}px 'Instrument Sans', system-ui, sans-serif`;
    if (lt < 2.6 && Math.floor(t * 2.5) % 2 === 0) {
      g.fillStyle = c.paper;
      g.fillRect(pad + 16 + g.measureText(typed).width, 45, 2, 19);
    }
    if (lt > 3) {
      g.fillStyle = c.signal;
      g.fillRect(pad + 14, 54, g.measureText(ROUGH).width * smooth((lt - 3) / 0.5), 2);
    }
    if (lt > 2 && lt < 3.2) {
      const x = lerp(pad, w - pad, (lt - 2) / 1.2);
      g.fillStyle = c.ice;
      g.fillRect(x, 30, 3, 48);
    }

    text(g, 'Rewritten', pad, 96, c.mist, 12, 'left');
    box(g, pad, 110, w - pad * 2, h - 124, 6, undefined, c.ice);
    const step = (h - 140) / CLEAR.length;
    CLEAR.forEach((line, i) => {
      const k = clamp((lt - 3.4 - i * 0.85) / 0.8);
      if (k > 0) {
        const y = 118 + step * (i + 0.5);
        text(g, line.slice(0, Math.ceil(k * line.length)), pad + 14, y, c.paper, size, 'left');
      }
    });
    g.globalAlpha = 1;
  },
};

/* Pick a quality, then watch it download. */
const ytdl: Scene = {
  label: 'Illustration of choosing a format and a download progress bar filling up.',
  still: 2.4,
  draw(g, w, h, t, c) {
    const options = ['1080p', '720p', 'Audio only'];
    const cycle = 4.5;
    const pick = Math.floor(t / cycle) % options.length;
    const lt = t % cycle;
    const p = smooth((lt - 0.8) / 2.6);
    const pad = 16;

    const vw = Math.min(w - pad * 2, 230);
    const vx = (w - vw) / 2;
    const vh = h * 0.42;
    box(g, vx, 16, vw, vh, 8, c.ink2, c.line);
    const mid = 16 + vh / 2;
    if (pick === 2) {
      const bars = 27;
      for (let i = 0; i < bars; i++) {
        const a = 6 + Math.abs(Math.sin(t * 4 + i * 0.7) * Math.cos(i * 0.33 + t)) * vh * 0.62;
        box(g, vx + 12 + (i * (vw - 24)) / bars, mid - a / 2, 3.5, a, 2, i / bars <= p ? c.signal : c.mist);
      }
    } else {
      g.beginPath();
      g.moveTo(w / 2 - 12, mid - 16);
      g.lineTo(w / 2 + 18, mid);
      g.lineTo(w / 2 - 12, mid + 16);
      g.closePath();
      g.fillStyle = c.signal;
      g.fill();
    }

    const gap = 8;
    const ow = (w - pad * 2 - gap * 2) / 3;
    const oy = 16 + vh + 18;
    options.forEach((o, i) => {
      const x = pad + i * (ow + gap);
      const on = i === pick;
      box(g, x, oy, ow, 32, 5, on ? c.ice : undefined, on ? c.ice : c.line);
      text(g, o, x + ow / 2, oy + 17, on ? c.ink : c.mist, 13, 'center', 600);
    });

    const by = h - 44;
    box(g, pad, by, w - pad * 2, 12, 6, c.ink2, c.line);
    if (p > 0) box(g, pad, by, Math.max(12, (w - pad * 2) * p), 12, 6, c.signal);
    const status = p >= 1 ? 'Saved' : p > 0 ? 'Downloading' : 'Ready';
    text(g, status, w / 2, h - 16, c.paper, 13);
  },
};

export const scenes: Record<string, Scene> = { assets, resnet, tweets, prompt, ytdl };
