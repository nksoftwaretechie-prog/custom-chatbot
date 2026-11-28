import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatMessage, ChatRole, ReplySource } from '../types';
import { resolveReply } from '../services/chatService';
import type { ChatServiceOptions } from '../services/chatService';
import { uid } from '../utils/id';

export interface UseChatOptions extends ChatServiceOptions {
  welcomeMessage?: string;
  /** Minimum "typing..." time in ms. Default 600 */
  typingDelay?: number;
}

const createMessage = (role: ChatRole, text: string, source?: ReplySource): ChatMessage => ({
  id: uid(),
  role,
  text,
  createdAt: Date.now(),
  source,
});

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function useChat(options: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    options.welcomeMessage ? [createMessage('bot', options.welcomeMessage)] : []
  );
  const [isTyping, setIsTyping] = useState(false);

  const messagesRef = useRef(messages);
  const optionsRef = useRef(options);
  const busyRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  // Always read the latest props inside `send` without re-creating it.
  useEffect(() => {
    optionsRef.current = options;
  });

  // Cancel any in-flight request when the widget unmounts.
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const push = useCallback((message: ChatMessage) => {
    messagesRef.current = [...messagesRef.current, message];
    setMessages(messagesRef.current);
  }, []);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busyRef.current) return;

      busyRef.current = true;
      const history = messagesRef.current; // conversation before this message
      push(createMessage('user', text));
      setIsTyping(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const opts = optionsRef.current;
      const startedAt = Date.now();

      try {
        const reply = await resolveReply(text, history, opts, controller.signal);
        const remaining = (opts.typingDelay ?? 600) - (Date.now() - startedAt);
        if (remaining > 0) await wait(remaining);
        if (controller.signal.aborted) return;
        push(createMessage('bot', reply.text, reply.source));
      } catch {
        // Only cancellation reaches here; nothing to show.
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          busyRef.current = false;
          setIsTyping(false);
        }
      }
    },
    [push]
  );

  /** Clear the conversation (back to just the welcome message). */
  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    busyRef.current = false;
    const welcome = optionsRef.current.welcomeMessage;
    messagesRef.current = welcome ? [createMessage('bot', welcome)] : [];
    setMessages(messagesRef.current);
    setIsTyping(false);
  }, []);

  return { messages, isTyping, send, reset };
}
