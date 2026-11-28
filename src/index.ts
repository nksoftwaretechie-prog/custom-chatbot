export { ChatbotWidget } from './components/ChatbotWidget';
export { ChatHeader } from './components/ChatHeader';
export { ChatInput } from './components/ChatInput';
export { ChatWindow } from './components/ChatWindow';
export { FloatingButton } from './components/FloatingButton';
export { MessageBubble } from './components/MessageBubble';
export { MessageList } from './components/MessageList';
export { QuickReplies } from './components/QuickReplies';
export { TypingIndicator } from './components/TypingIndicator';

export { useChat } from './hooks/useChat';
export type { UseChatOptions } from './hooks/useChat';
export { useDrag } from './hooks/useDrag';
export { useViewport } from './hooks/useViewport';
export type { Viewport } from './hooks/useViewport';

export { createHttpAdapter, extractReply } from './adapters/httpAdapter';
export { findLocalReply } from './adapters/localAdapter';
export { DEFAULT_FALLBACK, resolveReply } from './services/chatService';
export type { ChatReply, ChatServiceOptions } from './services/chatService';

export type {
  ChatbotRenderContext,
  ChatbotWidgetProps,
  ChatMessage,
  ChatRole,
  Corner,
  HttpApiConfig,
  Point,
  PredefinedResponse,
  ReplySource,
  ReplyStrategy,
  SendHandler,
} from './types';
