// Small markdown subset rendered to React elements, so model text is never parsed as HTML.
import React from 'react';

const INLINE =
  /(`[^`\n]+`)|(\*\*[^\n]+?\*\*)|(\[[^\]\n]+\]\([^\s)]+\))|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"*])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|((?<![\w*])\*[^\s*](?:[^*\n]*[^\s*])?\*(?![\w*]))/g;

const safeHref = (url: string): string | null => (/^(https?:\/\/|mailto:)/i.test(url) ? url : null);

const link = (href: string, label: React.ReactNode, key: number) => (
  <a key={key} href={href} title={href} target="_blank" rel="noopener noreferrer">
    {label}
  </a>
);

const inline = (text: string): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const [token, code, bold, md, url, email, italic] = match;
    const key = match.index;
    out.push(text.slice(last, key));
    if (code) out.push(<code key={key}>{code.slice(1, -1)}</code>);
    else if (bold) out.push(<strong key={key}>{inline(bold.slice(2, -2))}</strong>);
    else if (md) {
      const split = md.indexOf('](');
      const label = md.slice(1, split);
      const href = safeHref(md.slice(split + 2, -1));
      out.push(href ? link(href, label, key) : label);
    } else if (url) out.push(link(url, url.replace(/^https?:\/\//, ''), key));
    else if (email) out.push(link(`mailto:${email}`, email, key));
    else if (italic) out.push(<em key={key}>{italic.slice(1, -1)}</em>);
    last = key + token.length;
  }
  out.push(text.slice(last));
  return out;
};

const BULLET = /^\s*[-*•]\s+/;
const NUMBER = /^\s*(\d+)[.)]\s+/;
const FENCE = /^\s*```/;

export const Markdown: React.FC<{ text: string }> = React.memo(({ text }) => {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const key = i;
    if (FENCE.test(line)) {
      const code: string[] = [];
      for (i++; i < lines.length && !FENCE.test(lines[i]); i++) code.push(lines[i]);
      i++;
      blocks.push(
        <pre key={key} tabIndex={0}>
          <code>{code.join('\n')}</code>
        </pre>,
      );
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      const ordered = NUMBER.test(line);
      const marker = ordered ? NUMBER : BULLET;
      const start = ordered ? Number(line.match(NUMBER)![1]) : undefined;
      const items: React.ReactNode[] = [];
      for (; i < lines.length && marker.test(lines[i]); i++) {
        items.push(<li key={i}>{inline(lines[i].replace(marker, ''))}</li>);
      }
      blocks.push(ordered ? <ol key={key} start={start}>{items}</ol> : <ul key={key}>{items}</ul>);
    } else if (!line.trim()) {
      i++;
    } else {
      const heading = line.match(/^\s*#{1,6}\s+(.*)/);
      blocks.push(<p key={key}>{heading ? <strong>{inline(heading[1])}</strong> : inline(line)}</p>);
      i++;
    }
  }
  return <>{blocks}</>;
});
