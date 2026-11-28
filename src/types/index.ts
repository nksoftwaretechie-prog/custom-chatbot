import type { CSSProperties, ReactNode } from 'react';
import type { ChatMessage, HttpApiConfig, PredefinedResponse, ReplyStrategy, SendHandler } from './chat';

export type {
  ChatMessage,
  ChatRole,
  HttpApiConfig,
  PredefinedResponse,
  ReplySource,
  ReplyStrategy,
  SendHandler,
} from './chat';

export interface ChatbotRenderContext {
  messages: ChatMessage[];
  isTyping: boolean;
  send: (text: string) => Promise<void>;
  reset: () => void;
  close: () => void;
}

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface Point {
  x: number;
  y: number;
}

export interface ChatbotWidgetProps {
  // ---------------------------------------------------------------- placement
  /**
   * true  -> user can drag the launcher anywhere on screen.
   * false -> launcher is pinned to `position` (a corner).
   */
  movable?: boolean;

  /**
   * Fixed mode: the corner the widget is pinned to.
   * Movable mode: the corner it starts in.
   */
  position?: Corner;

  /** Distance (px) from the screen edge. Default 24 */
  offset?: number;

  // ----------------------------------------------------------------- launcher
  /** Launcher diameter in px. Default 60 */
  buttonSize?: number;

  /** Launcher icon: an image URL (png/svg/...) or any React node. */
  buttonIcon?: string | ReactNode;

  /** Icon shown on the launcher while the chat is open. */
  buttonCloseIcon?: string | ReactNode;

  // ------------------------------------------------------------------- window
  /** Chat window size in px (it shrinks automatically on small screens). */
  windowWidth?: number;
  windowHeight?: number;

  /** Header title. */
  title?: string;

  /** 'light' (default) or 'dark'. */
  theme?: 'light' | 'dark';

  // --------------------------------------------------------------------- chat
  /** First bot message. Default: "Hi! How can I help you today?" Pass '' for none. */
  welcomeMessage?: string;

  /** Input placeholder. */
  placeholder?: string;

  /** Suggestion chips shown above the input. Clicking one sends it as a message. */
  quickReplies?: string[];

  // ------------------------------------------------------------------ replies
  /** Ready-made answers that work with no API. First match wins. */
  responses?: PredefinedResponse[];

  /** Shown when nothing else can answer. */
  fallbackMessage?: string;

  /** Simple GET/POST endpoint. Optional. */
  api?: HttpApiConfig;

  /** Your own reply function. Takes priority over `api`. Optional. */
  onSend?: SendHandler;

  /** Order of lookup. Default 'local-first'. */
  strategy?: ReplyStrategy;

  /** Minimum "typing..." time in ms so replies don't feel instant. Default 600 */
  typingDelay?: number;

  /** Called when the API / onSend throws (the user still gets a reply). */
  onError?: (error: unknown) => void;

  // ----------------------------------------------------------------- open state
  /** Uncontrolled initial state. */
  defaultOpen?: boolean;
  /** Controlled state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;

  // ------------------------------------------------------------------ styling
  className?: string;
  buttonClassName?: string;
  windowClassName?: string;
  style?: CSSProperties;
  buttonStyle?: CSSProperties;
  windowStyle?: CSSProperties;

  /** Show a reset/clear conversation button in the header. Default false */
  showReset?: boolean;

  /** Called when the user resets the conversation. */
  onReset?: () => void;

  /** Close the chat window when pressing Escape. Default true */
  allowEscapeClose?: boolean;

  /** Replace the default chat UI inside the window with your own content or render function. */
  children?: ReactNode | ((context: ChatbotRenderContext) => ReactNode);
}
