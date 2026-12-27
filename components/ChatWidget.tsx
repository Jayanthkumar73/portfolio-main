import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { person, type Project } from '../data/profile';
import { ChatError, streamReply } from '../services/chatClient';
import { answerLocally, projectsIn, suggestFollowUps, type Turn } from '../services/localBrain';
import { Markdown } from '../services/markdown';
import './chat.css';

interface Message extends Turn {
  id: string;
  offline?: boolean;
  busyServer?: boolean;
  note?: 'stopped' | 'cut';
}

const FIRST = person.name.split(' ')[0];
const TITLE = `Ask about ${FIRST}`;
const STORAGE_KEY = 'jk-chat-v1';
const MAX_INPUT = 1000;
const STARTERS = ['Why should I hire him?', "What's his best project?", 'What are his skills?', 'Where does he work now?'];
const GREETING = `Hi, I'm ${FIRST}'s portfolio assistant. Ask about his projects, stack or role fit. In a hurry? Try **Why should I hire him?**`;
// The server rejects bodies over 24,000 bytes, so long chats drop their oldest turns.
const MAX_HISTORY_BYTES = 20_000;
const SHEET_QUERY = '(max-width: 40rem)';

const newId = () => Math.random().toString(36).slice(2, 10);

const loadMessages = (): Message[] => {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (m): m is Message => !!m && typeof m.id === 'string' && typeof m.text === 'string' && (m.role === 'user' || m.role === 'model'),
    );
  } catch {
    return [];
  }
};

/** Recent turns, trimmed to what the server accepts. */
const toHistory = (messages: Message[]): Turn[] => {
  const turns = messages
    .filter((m) => m.text.trim())
    .slice(-12)
    .map(({ role, text }) => ({ role, text: text.slice(0, role === 'user' ? 1500 : 4000) }));
  const bytes = () => new TextEncoder().encode(JSON.stringify(turns)).length;
  while (turns.length > 1 && bytes() > MAX_HISTORY_BYTES) turns.shift();
  while (turns.length && turns[0].role !== 'user') turns.shift();
  return turns;
};

/** The one project an answer is about, if its links aren't already in the text. */
const cardFor = (text: string): Project | null => {
  const found = projectsIn(text);
  const [p] = found;
  if (found.length !== 1 || !(p.live || p.repo)) return null;
  return [p.live, p.repo].some((url) => url && text.includes(url)) ? null : p;
};

/** Suggestions for a conversation restored after a reload. */
const chipsFor = (messages: Message[]): string[] => {
  const last = messages[messages.length - 1];
  const asked = messages.filter((m) => m.role === 'user').map((m) => m.text);
  return last?.role === 'model' && last.text ? suggestFollowUps(asked[asked.length - 1] ?? '', last.text, asked) : [];
};

const Icon: React.FC<{ d: string }> = ({ d }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const ChatWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [chips, setChips] = useState<string[]>(() => chipsFor(loadMessages()));
  const [announcement, setAnnouncement] = useState('');
  const [away, setAway] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stickRef = useRef(true);

  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      /* storage may be blocked; the chat still works */
    }
  }, [messages, busy]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Follow new text only while the reader is already at the bottom.
  useLayoutEffect(() => {
    const log = logRef.current;
    if (!open || !log || !stickRef.current) return;
    // Follow new text, but never push the latest question off the top.
    const asked = log.querySelectorAll<HTMLElement>('.chat-msg-user');
    const top = asked.length ? asked[asked.length - 1].offsetTop - 8 : Infinity;
    log.scrollTop = Math.min(log.scrollHeight - log.clientHeight, top);
  }, [messages, chips, open]);

  const onScroll = () => {
    const log = logRef.current!;
    stickRef.current = log.scrollHeight - log.scrollTop - log.clientHeight < 48;
    setAway(!stickRef.current);
  };

  const jumpToEnd = () => {
    stickRef.current = true;
    setAway(false);
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
    refocus();
  };

  // A clicked chip or button disappears, so put focus somewhere useful.
  const refocus = () => {
    if (window.matchMedia(SHEET_QUERY).matches) panelRef.current?.focus();
    else inputRef.current?.focus();
  };

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [input, open]);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!open) return;
    const sheet = window.matchMedia(SHEET_QUERY);
    // Don't pop the phone keyboard just by opening.
    if (sheet.matches) panelRef.current?.focus();
    else inputRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab' && sheet.matches && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), textarea, a[href], pre')];
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    // Keep the sheet above the on-screen keyboard.
    const viewport = window.visualViewport;
    const fit = () => {
      panelRef.current?.style.setProperty('--chat-vh', `${viewport!.height}px`);
      panelRef.current?.style.setProperty('--chat-top', `${viewport!.offsetTop}px`);
    };
    const overflow = document.body.style.overflow;
    if (sheet.matches) document.body.style.overflow = 'hidden';
    if (viewport) {
      fit();
      viewport.addEventListener('resize', fit);
      viewport.addEventListener('scroll', fit);
    }
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      viewport?.removeEventListener('resize', fit);
      viewport?.removeEventListener('scroll', fit);
      document.body.style.overflow = overflow;
    };
  }, [open, close]);

  const run = async (question: string, before: Message[]) => {
    const userMessage: Message = { id: newId(), role: 'user', text: question };
    const replyId = newId();
    const controller = new AbortController();
    abortRef.current = controller;
    stickRef.current = true;
    setAway(false);
    setBusy(true);
    setChips([]);
    setAnnouncement('');
    setMessages([...before, userMessage, { id: replyId, role: 'model', text: '' }]);

    const patch = (change: Partial<Message>) => {
      if (abortRef.current !== controller) return; // cleared or superseded
      setMessages((list) => list.map((m) => (m.id === replyId ? { ...m, ...change } : m)));
    };
    const asked = before.filter((m) => m.role === 'user').map((m) => m.text);
    let followUps: string[] = [];

    try {
      const answer = await streamReply(toHistory([...before, userMessage]), controller.signal, (text) => patch({ text }));
      patch({ text: answer });
      setAnnouncement(answer);
      followUps = suggestFollowUps(question, answer, asked);
    } catch (error) {
      if (controller.signal.aborted) {
        patch({ note: 'stopped' });
      } else if (error instanceof ChatError && error.partial) {
        // Keep what arrived and offer a retry rather than appending a second answer.
        patch({ note: 'cut' });
        setAnnouncement('The reply was cut off.');
      } else {
        const local = answerLocally(question, toHistory(before));
        patch({ text: local.text, offline: true, busyServer: error instanceof ChatError && error.reason === 'rate_limited' });
        setAnnouncement(local.text);
        followUps = local.suggestions;
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setBusy(false);
        setChips(followUps);
      }
    }
  };

  const send = (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    setInput('');
    void run(question, messages);
  };

  const retry = () => {
    const index = messages.map((m) => m.role).lastIndexOf('user');
    if (index >= 0 && !busy) void run(messages[index].text, messages.slice(0, index));
  };

  const stop = () => abortRef.current?.abort();

  const clear = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
    setMessages([]);
    setChips([]);
    setAnnouncement('');
    setAway(false);
    stickRef.current = true;
    inputRef.current?.focus();
  };

  const suggestions = busy ? [] : messages.length === 0 ? STARTERS : chips;
  const lastId = messages[messages.length - 1]?.id;

  return (
    <div className="chat-root">
      {open && (
        <div
          ref={panelRef}
          id="chat-panel"
          className="chat-panel"
          role="dialog"
          aria-labelledby="chat-title"
          aria-modal={window.matchMedia(SHEET_QUERY).matches || undefined}
          tabIndex={-1}
        >
          <header className="chat-header">
            <div>
              <h2 id="chat-title" className="chat-title">{TITLE}</h2>
              <p className="chat-subtitle">
                <a href={person.resume} target="_blank" rel="noopener noreferrer">Resume</a>
                <a href={`mailto:${person.email}`}>Email him</a>
              </p>
            </div>
            <button type="button" className="chat-tool" onClick={clear} disabled={!messages.length}>
              Clear
            </button>
            <button type="button" className="chat-tool chat-close" onClick={close} aria-label="Close chat">
              <Icon d="M6 6l12 12M18 6L6 18" />
            </button>
          </header>

          <div className="chat-body">
            <div ref={logRef} className="chat-log" onScroll={onScroll}>
              <div className="chat-msg chat-msg-model">
                <Markdown text={GREETING} />
              </div>

              {messages.map((m, i) => {
                const done = !(busy && m.id === lastId);
                const card = m.role === 'model' && done ? cardFor(m.text) : null;
                // Say "offline" once per run of offline answers, not under every one.
                const repeat = messages[i - 2]?.offline && !m.busyServer;
                return (
                <div key={m.id} className={`chat-msg chat-msg-${m.role}`}>
                  <span className="chat-sr">{m.role === 'user' ? 'You said: ' : 'Assistant said: '}</span>
                  {m.role === 'user' ? (
                    m.text
                  ) : m.text ? (
                    <Markdown text={m.text} />
                  ) : busy && m.id === lastId ? (
                    <span className="chat-typing" role="img" aria-label="Writing a reply">
                      <i /><i /><i />
                    </span>
                  ) : null}
                  {card && (
                    <div className="chat-card">
                      <strong>{card.name}</strong>
                      <span>{card.stack.slice(0, 4).join(', ')}</span>
                      <div>
                        {card.live && <a href={card.live} target="_blank" rel="noopener noreferrer">Open demo</a>}
                        {card.repo && <a href={card.repo} target="_blank" rel="noopener noreferrer">Source code</a>}
                      </div>
                    </div>
                  )}
                  {m.offline && !repeat && (
                    <p className="chat-note">
                      {m.busyServer ? 'Too many questions at once, so this is from his saved profile' : 'Offline answer, from his saved profile'}
                    </p>
                  )}
                  {m.note && (
                    <p className="chat-note">
                      {m.note === 'stopped' ? 'Stopped' : 'The reply was cut off'}
                      {m.id === lastId && !busy && (
                        <button type="button" className="chat-retry" onClick={retry}>
                          Try again
                        </button>
                      )}
                    </p>
                  )}
                </div>
                );
              })}

              {suggestions.length > 0 && (
                <ul className="chat-chips" aria-label="Suggested questions">
                  {suggestions.map((s) => (
                    <li key={s}>
                      <button type="button" className="chat-chip" onClick={() => { send(s); refocus(); }}>{s}</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {away && (
              <button type="button" className="chat-jump" onClick={jumpToEnd} aria-label="Jump to latest">↓ More</button>
            )}
          </div>

          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              ref={inputRef}
              className="chat-input"
              rows={1}
              maxLength={MAX_INPUT}
              value={input}
              placeholder="Type a question"
              aria-label="Your question"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            {/* Distinct keys stop a click on Stop from turning into a submit. */}
            {busy ? (
              <button key="stop" type="button" className="chat-send chat-stop" onClick={stop}>Stop</button>
            ) : (
              <button key="send" type="submit" className="chat-send" disabled={!input.trim()}>Send</button>
            )}
          </form>
        </div>
      )}

      <div className="chat-sr" aria-live="polite">{announcement}</div>

      <button
        ref={launcherRef}
        type="button"
        className={`chat-launcher${open ? ' chat-launcher-open' : ''}`}
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls={open ? 'chat-panel' : undefined}
      >
        <span className="chat-caret" aria-hidden="true">&gt;_</span>
        {open ? 'Close chat' : TITLE}
      </button>
    </div>
  );
};
