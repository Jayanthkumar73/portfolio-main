import React, { useEffect, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { person } from '../data/profile';
import './contact.css';

type Status = 'idle' | 'sending' | 'sent' | 'handoff' | 'error';
type Field = 'name' | 'email' | 'subject' | 'message';

const SERVICE_ID = process.env.EMAILJS_SERVICE_ID || '';
const TEMPLATE_ID = process.env.EMAILJS_TEMPLATE_ID || '';
const PUBLIC_KEY = process.env.EMAILJS_PUBLIC_KEY || '';
const emailjsReady = Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

const empty = { name: '', email: '', subject: '', message: '' };
const headline = 'Say hello';

const indiaTime = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
const indiaDay = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'long' });


const profilePath = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

const channels = [
  { label: 'Phone', value: person.phone, href: `tel:${person.phone.replace(/\s/g, '')}`, external: false },
  { label: 'LinkedIn', value: profilePath(person.linkedin), href: person.linkedin, external: true },
  { label: 'GitHub', value: profilePath(person.github), href: person.github, external: true },
  { label: 'Resume', value: 'View on Google Drive', href: person.resume, external: true },
];

export const Contact: React.FC = () => {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<Status>('idle');
  const [sentCopy, setSentCopy] = useState(empty);
  const [active, setActive] = useState<Field | null>(null);
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const [onscreen, setOnscreen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const copyTimer = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnscreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!onscreen) return;
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(timer);
  }, [onscreen]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // Keep the newest lines of a long message visible in the preview.
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [form.message]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (status !== 'idle' && status !== 'sending') setStatus('idle');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;

    // Without EmailJS keys, hand the message to the visitor's mail app.
    if (!emailjsReady) {
      const subject = form.subject || `Portfolio message from ${form.name}`;
      const body = `${form.message}\n\n${form.name} (${form.email})`;
      window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus('handoff');
      return;
    }

    setStatus('sending');
    try {
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        { from_name: form.name, from_email: form.email, subject: form.subject, message: form.message },
        { publicKey: PUBLIC_KEY },
      );
      setSentCopy(form);
      setStatus('sent');
      setForm(empty);
    } catch (err) {
      console.error('EmailJS error:', err);
      setStatus('error');
    }
  };

  const submitOnShortcut = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  const copyEmail = async () => {
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
    copyTimer.current = window.setTimeout(() => setCopied(null), 3000);
  };

  const feedback: Record<Status, string> = {
    idle: '',
    sending: 'Sending your message.',
    sent: 'Message sent. I will reply to the email address you gave.',
    handoff: `Your email app should open with the message filled in. It is not sent until you send it there. If nothing opens, write to ${person.email}.`,
    error: `The message could not be sent. Please email ${person.email} directly.`,
  };

  const stateLabel: Record<Status, string> = {
    idle: Object.values(form).some(Boolean) ? 'Draft, not sent' : 'Empty draft',
    sending: 'Sending',
    sent: 'Sent',
    handoff: 'Waiting in your email app',
    error: 'Not sent',
  };

  const shown = status === 'sent' ? sentCopy : form;

  // One line of the live preview: the typed value or a placeholder, with a caret on the focused field.
  const live = (field: Field, placeholder: string) => (
    <>
      {shown[field] || (active !== field && <span className="contact-blank">{placeholder}</span>)}
      {active === field && status !== 'sent' && <span className="contact-caret" />}
    </>
  );

  const fieldProps = (name: Field) => ({
    name,
    required: true,
    value: form[name],
    onChange: handleChange,
    onFocus: () => setActive(name),
    onBlur: () => setActive(null),
  });

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="section contact-section"
      data-onscreen={onscreen}
      aria-labelledby="contact-title"
    >
      <div className="wrap">
        <div className="contact-head">
          <h2 id="contact-title" className="contact-title" aria-label={headline}>
            {headline.split(' ').map((word, w) => (
              <span key={word} className="contact-title-word" aria-hidden="true">
                {word.split('').map((ch, i) => (
                  <span key={i} style={{ '--i': w * 3 + i } as React.CSSProperties}>{ch}</span>
                ))}
              </span>
            ))}
          </h2>
          <p className="contact-clock">
            <span className="contact-clock-time">
              <time dateTime={now.toISOString()}>{indiaTime.format(now)}</time>
            </span>
            <span>{indiaDay.format(now)} in {person.location}</span>
          </p>
        </div>

        <div className="contact-console" data-status={status} data-started={Object.values(shown).some(Boolean)}>
          <form className="contact-form" onSubmit={handleSubmit} aria-labelledby="contact-form-title">
            <h3 id="contact-form-title" className="contact-wide">Write a message</h3>
            <label className="contact-field">
              <span>Your name</span>
              <input autoComplete="name" {...fieldProps('name')} />
            </label>
            <label className="contact-field">
              <span>Your email</span>
              <input type="email" autoComplete="email" {...fieldProps('email')} />
            </label>
            <label className="contact-field contact-wide">
              <span>Subject</span>
              <input {...fieldProps('subject')} />
            </label>
            <label className="contact-field contact-wide">
              <span>Message</span>
              <textarea rows={6} onKeyDown={submitOnShortcut} {...fieldProps('message')} />
            </label>
            <div className="contact-actions contact-wide">
              <button type="submit" className="btn btn-signal" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending' : emailjsReady ? 'Send message' : 'Write in email app'}
              </button>
              <span className="contact-shortcut">Ctrl or ⌘ + Enter in the message box also works.</span>
              <p className="contact-feedback" role="status">{feedback[status]}</p>
            </div>
          </form>

          <div className="contact-preview" aria-hidden="true">
            <div className="contact-sheet">
              <p className="contact-state">{stateLabel[status]}</p>
              <dl className="contact-meta">
                <dt>To</dt>
                <dd>{person.name}</dd>
                <dt>From</dt>
                <dd>
                  {live('name', 'your name')}
                  <span className="contact-from-email">{live('email', 'your email')}</span>
                </dd>
                <dt>Subject</dt>
                <dd className="contact-subject">{live('subject', 'your subject')}</dd>
              </dl>
              <div ref={bodyRef} className="contact-body" tabIndex={-1}>{live('message', 'Your message appears here as you type.')}</div>
              {status === 'sent' && <span className="contact-stamp">Sent</span>}
            </div>
          </div>

          <div className="contact-route" aria-hidden="true">
            <span className="contact-node">You</span>
            <span className="contact-link" />
            <span className="contact-node">{emailjsReady ? 'EmailJS' : 'Your email app'}</span>
            <span className="contact-link" />
            <span className="contact-node">{person.name.split(' ')[0]}’s inbox</span>
          </div>
        </div>

        <ul className="contact-channels">
          <li className="contact-channel contact-channel-email">
            <a href={`mailto:${person.email}`}>
              <span>Email</span>
              <strong>{person.email}</strong>
            </a>
            <button type="button" className="btn" onClick={copyEmail}>
              {copied === 'yes' ? 'Copied' : 'Copy email'}
            </button>
            <span className="contact-copy-status" role="status">
              {copied === 'yes' && 'Email address copied.'}
              {copied === 'failed' && 'Could not copy. Select the address and copy it yourself.'}
            </span>
          </li>
          {channels.map((c) => (
            <li key={c.label} className="contact-channel">
              <a href={c.href} {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                <span>{c.label}</span>
                <strong>{c.value}</strong>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
