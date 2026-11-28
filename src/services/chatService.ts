import type { ChatMessage, PredefinedResponse, ReplySource, ReplyStrategy, SendHandler } from '../types';
import { findLocalReply } from '../adapters/localAdapter';

export const DEFAULT_FALLBACK = "Sorry, I don't have an answer for that yet.";

export interface ChatServiceOptions {
  responses?: PredefinedResponse[];
  fallbackMessage?: string;
  strategy?: ReplyStrategy;
  /** Your onSend function, or one built from the `api` config. */
  handler?: SendHandler;
  onError?: (error: unknown) => void;
}

export interface ChatReply {
  text: string;
  source: ReplySource;
}

/**
 * Decide the bot's reply. Never throws (except when the request was cancelled),
 * so the user always gets an answer:
 *
 *   local-first:  predefined  ->  API  ->  fallback
 *   api-first:    API  ->  predefined  ->  fallback
 */
export async function resolveReply(
  message: string,
  history: ChatMessage[],
  options: ChatServiceOptions,
  signal: AbortSignal
): Promise<ChatReply> {
  const {
    responses = [],
    fallbackMessage = DEFAULT_FALLBACK,
    strategy = 'local-first',
    handler,
    onError,
  } = options;

  const local = (): ChatReply | null => {
    const text = findLocalReply(message, responses);
    return text ? { text, source: 'local' } : null;
  };

  if (strategy === 'local-first') {
    const hit = local();
    if (hit) return hit;
  }

  if (handler) {
    try {
      const text = await handler(message, history, signal);
      if (typeof text === 'string' && text.trim()) return { text, source: 'api' };
    } catch (error) {
      if (signal.aborted) throw error;
      onError?.(error);
    }
  }

  if (strategy === 'api-first') {
    const hit = local();
    if (hit) return hit;
  }

  return { text: fallbackMessage, source: 'fallback' };
}
