import React, { useState, useRef, useEffect } from 'react';
import { streamMessageToNova, resetChat, isChatConfigured } from '../services/geminiService';
import { ChatMessage } from '../types';

const GREETING: ChatMessage = {
  id: 'init',
  role: 'model',
  text:
    "Hi! I'm **NOVA**, Jayanth's AI assistant. He's currently a **Software Engineer Intern at NaviKenz** and a fresh B.Tech CSE graduate from SRM University AP. Ask me about his skills, projects, experience, or anything else! 👋",
  timestamp: new Date(),
};

const SUGGESTIONS = [
  'What are his strongest skills?',
  'Tell me about his projects',
  'Where is he currently working?',
  'What is his tech stack?',
];

// ---------------------------------------------------------------------------
// Tiny, safe markdown renderer (bold, bullets, links, line breaks)
// ---------------------------------------------------------------------------
const renderInline = (text: string, keyBase: string): React.ReactNode[] => {
  const nodes: React.ReactNode[] = [];
  // Split on **bold**, [label](url), and bare URLs while keeping delimiters.
  const regex = /(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))|(https?:\/\/[^\s)]+)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={`${keyBase}-b-${i}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('[')) {
      const label = token.slice(1, token.indexOf(']'));
      const url = token.slice(token.indexOf('(') + 1, -1);
      nodes.push(
        <a key={`${keyBase}-l-${i}`} href={url} target="_blank" rel="noreferrer" className="text-neon-cyan underline underline-offset-2 hover:text-white">
          {label}
        </a>
      );
    } else {
      nodes.push(
        <a key={`${keyBase}-u-${i}`} href={token} target="_blank" rel="noreferrer" className="text-neon-cyan underline underline-offset-2 hover:text-white break-all">
          {token}
        </a>
      );
    }
    last = match.index + token.length;
    i++;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];

  const flushBullets = (key: string) => {
    if (bullets.length) {
      blocks.push(
        <ul key={key} className="list-disc list-inside space-y-1 my-1">
          {bullets.map((b, idx) => (
            <li key={idx}>{renderInline(b, `${key}-${idx}`)}</li>
          ))}
        </ul>
      );
      bullets = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (/^[-*]\s+/.test(trimmed)) {
      bullets.push(trimmed.replace(/^[-*]\s+/, ''));
    } else {
      flushBullets(`ul-${idx}`);
      if (trimmed) {
        blocks.push(
          <p key={`p-${idx}`} className="my-0.5">
            {renderInline(trimmed, `p-${idx}`)}
          </p>
        );
      }
    }
  });
  flushBullets('ul-end');

  return <div className="space-y-1">{blocks}</div>;
};

// ---------------------------------------------------------------------------

const formatTime = (d: Date) =>
  d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasNewReply, setHasNewReply] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen, isLoading]);

  useEffect(() => {
    if (isOpen) {
      setHasNewReply(false);
      setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [isOpen]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: trimmed,
      timestamp: new Date(),
    };
    const aiId = (Date.now() + 1).toString();

    // Add user message and an empty placeholder for the AI reply
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: aiId, role: 'model', text: '', timestamp: new Date() },
    ]);
    setInput('');
    setIsLoading(true);

    try {
      await streamMessageToNova(trimmed, (partial) => {
        setIsLoading(false);
        setMessages((prev) =>
          prev.map((m) => (m.id === aiId ? { ...m, text: partial } : m))
        );
      });
    } catch (err: any) {
      console.error('NOVA error:', err);
      const isNotConfigured = err?.message === 'NOT_CONFIGURED';
      const isModelError = err?.message?.includes('models/') || err?.message?.includes('404') || err?.status === 404;
      const errorText = isNotConfigured
        ? "⚠️ My AI core isn't configured yet (missing API key). You can still reach Jayanth directly at **s.jayanthkumr12@gmail.com**."
        : isModelError
        ? "⚠️ Model configuration error. Please contact the site owner."
        : `⚠️ My uplink hit a snag: ${err?.message || 'Unknown error'}. Please try again or email **s.jayanthkumr12@gmail.com**.`;
      setMessages((prev) =>
        prev.map((m) => (m.id === aiId ? { ...m, text: errorText } : m))
      );
    } finally {
      setIsLoading(false);
      if (!isOpen) setHasNewReply(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const handleClear = () => {
    resetChat();
    setMessages([{ ...GREETING, timestamp: new Date() }]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-[92vw] max-w-[400px] h-[min(560px,75vh)] glass-card rounded-3xl flex flex-col shadow-2xl shadow-neon-purple/20 border border-neon-cyan/20 animate-fade-in-up origin-bottom-right overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-white/10 bg-gradient-to-r from-neon-purple/20 to-neon-blue/20 flex justify-between items-center backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-neon-cyan to-neon-blue flex items-center justify-center font-orbitron font-bold text-black text-sm">
                N
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-dark-card"></span>
              </div>
              <div>
                <div className="font-orbitron font-bold text-neon-cyan tracking-wider text-sm leading-tight">
                  NOVA
                </div>
                <div className="text-[11px] text-gray-300">Jayanth's AI assistant · Online</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleClear}
                title="Clear chat"
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize"
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-scroll flex-grow overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'model' && (
                  <div className="w-7 h-7 shrink-0 rounded-full bg-gradient-to-br from-neon-cyan to-neon-blue flex items-center justify-center font-orbitron font-bold text-black text-[11px]">
                    N
                  </div>
                )}
                <div className="max-w-[78%]">
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm font-outfit leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-neon-blue to-accent-indigo text-white rounded-br-md'
                        : 'bg-white/10 text-gray-100 rounded-bl-md border border-white/10'
                    }`}
                  >
                    {msg.role === 'model' && msg.text === '' ? (
                      // Loading dots inside the placeholder bubble
                      <div className="flex space-x-1.5 items-center py-0.5">
                        <span className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce [animation-delay:0.15s]"></span>
                        <span className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce [animation-delay:0.3s]"></span>
                      </div>
                    ) : msg.role === 'model' ? (
                      <FormattedText text={msg.text} />
                    ) : (
                      msg.text
                    )}
                  </div>
                  <div className={`text-[10px] text-gray-500 mt-1 ${msg.role === 'user' ? 'text-right' : 'text-left ml-1'}`}>
                    {formatTime(new Date(msg.timestamp))}
                  </div>
                </div>
              </div>
            ))}

            {/* Legacy loading indicator - only shown if no placeholder exists yet */}
            {isLoading && !messages.some(m => m.role === 'model' && m.text === '') && (
              <div className="flex items-end gap-2 justify-start">
                <div className="w-7 h-7 shrink-0 rounded-full bg-gradient-to-br from-neon-cyan to-neon-blue flex items-center justify-center font-orbitron font-bold text-black text-[11px]">
                  N
                </div>
                <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-bl-md flex space-x-1.5 items-center border border-white/10">
                  <span className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce [animation-delay:0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce [animation-delay:0.3s]"></span>
                </div>
              </div>
            )}

            {/* Suggestions (only before the first user turn) */}
            {messages.length === 1 && !isLoading && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-xs px-3 py-1.5 rounded-full border border-neon-cyan/30 text-neon-cyan bg-neon-cyan/5 hover:bg-neon-cyan hover:text-black transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 bg-black/20">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Jayanth…"
                className="flex-grow bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan/50 focus:ring-1 focus:ring-neon-cyan/50 transition-all"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Send"
                className="p-2.5 bg-gradient-to-r from-neon-cyan to-neon-blue text-black rounded-full hover:shadow-lg hover:shadow-neon-cyan/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </div>
            {!isChatConfigured() && (
              <p className="text-[10px] text-amber-400/80 mt-2 px-1">
                AI key not set — responses are disabled. Reach Jayanth at s.jayanthkumr12@gmail.com
              </p>
            )}
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open chat"
        className="group relative w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/40 hover:shadow-cyan-500/60 transition-all hover:scale-110"
      >
        <span className="absolute inset-0 rounded-full border border-white/30 animate-ping opacity-20"></span>
        {hasNewReply && !isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-neon-purple border-2 border-dark-bg animate-pulse"></span>
        )}
        <svg className={`w-7 h-7 text-white transition-all duration-300 ${isOpen ? 'rotate-90 scale-0' : 'scale-100'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        <svg className={`absolute w-7 h-7 text-white transition-all duration-300 ${isOpen ? 'scale-100 rotate-0' : 'scale-0 -rotate-90'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
