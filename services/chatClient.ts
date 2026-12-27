import type { Turn } from './localBrain';

export type FailureReason = 'unavailable' | 'rate_limited';

export class ChatError extends Error {
  constructor(
    public reason: FailureReason,
    /** True when some of the answer had already arrived. */
    public partial: boolean,
  ) {
    super(reason);
  }
}

const FIRST_BYTE_TIMEOUT_MS = 30_000;
const STALL_TIMEOUT_MS = 20_000;

/** Streams a reply from /api/chat. Rejects with ChatError, or an AbortError if `signal` fired. */
export const streamReply = async (
  messages: Turn[],
  signal: AbortSignal,
  onText: (full: string) => void,
): Promise<string> => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });
  let timer = window.setTimeout(abort, FIRST_BYTE_TIMEOUT_MS);
  let full = '';

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: controller.signal,
    });
    // A static host can answer 200 with an HTML page, so check the type too.
    if (!response.ok || !response.body || !response.headers.get('content-type')?.startsWith('text/plain')) {
      throw new ChatError(response.status === 429 ? 'rate_limited' : 'unavailable', false);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      window.clearTimeout(timer);
      if (done) break;
      timer = window.setTimeout(abort, STALL_TIMEOUT_MS);
      full += decoder.decode(value, { stream: true });
      if (full) onText(full);
    }
    full += decoder.decode();
    if (!full.trim()) throw new ChatError('unavailable', false);
    return full;
  } catch (error) {
    if (signal.aborted) throw new DOMException('Stopped', 'AbortError');
    if (error instanceof ChatError) throw error;
    throw new ChatError('unavailable', full.length > 0);
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
};
