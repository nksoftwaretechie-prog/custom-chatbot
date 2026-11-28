# CustomChatbot

A lightweight, themeable React chatbot widget library with predefined local replies, a built-in HTTP adapter, custom async handlers, draggable placement, and a headless `useChat` hook.

## Features

- **Drop-in widget (`<ChatbotWidget />`)** with floating launcher, animated chat window, quick-reply chips, typing indicator, optional reset button, and `Escape` to close.
- **Draggable or corner-pinned** (`movable`, `position`, `offset`) with automatic viewport clamping and responsive sizing on small screens.
- **Flexible reply resolution**:
  - Predefined local rules (`string`, `RegExp`, or arrays of patterns and replies).
  - Simple HTTP adapter (`api` config for `GET` or `POST`, custom body/response parsers, timeout, and `AbortSignal` support).
  - Full control via `onSend(message, history, signal)`.
  - Configurable `strategy`: `'local-first'` (default) or `'api-first'`, with automatic `fallbackMessage`.
- **Headless mode & composable UI**: export `useChat`, `createHttpAdapter`, `findLocalReply`, `resolveReply`, and individual UI components.
- **CSS-variable theming**: built-in `'light'` and `'dark'` themes plus overridable `--cc-*` tokens.
- **Zero runtime dependencies** (React 18 & 19 peer dependencies only).

## Installation

```bash
npm install @naveenkumar-developer/custom-chatbot
```

Import the component and stylesheet in your app:

```tsx
import { ChatbotWidget } from '@naveenkumar-developer/custom-chatbot';
import '@naveenkumar-developer/custom-chatbot/style.css';
```

## Quick Start

```tsx
import { ChatbotWidget } from '@naveenkumar-developer/custom-chatbot';
import '@naveenkumar-developer/custom-chatbot/style.css';

export function App() {
  return (
    <ChatbotWidget
      title="Help Assistant"
      theme="light"
      welcomeMessage="Hi! How can I help you today?"
      quickReplies={['Pricing', 'Contact']}
      responses={[
        { match: ['pricing', 'cost'], reply: 'Starter is free; Pro is $19/mo.' },
        { match: /^(hi|hello)\b/i, reply: ['Hello!', 'Hey there!'] },
      ]}
      fallbackMessage="Sorry, I didn't understand that."
    />
  );
}
```

## Connecting a Backend

### Option 1: Built-in HTTP Config (`api`)

```tsx
<ChatbotWidget
  strategy="api-first"
  api={{
    url: '/api/chat',
    method: 'POST',
    headers: { Authorization: 'Bearer ...' },
    timeoutMs: 15000,
  }}
  onError={(err) => console.warn('Chat API error:', err)}
/>
```

By default, `POST` sends `{ message, history }` and extracts the reply from `reply`, `message`, `answer`, `response`, `text`, `content`, `output`, or nested `data.*`. Customize with `buildBody` and `parseResponse`.

### Option 2: Custom `onSend` Handler

```tsx
<ChatbotWidget
  onSend={async (message, history, signal) => {
    const res = await fetch('/api/custom', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
      signal,
    });
    const data = await res.json();
    return data.reply;
  }}
/>
```

## Headless Hook (`useChat`)

Build your own UI while reusing reply resolution, typing state, abort handling, and reset:

```tsx
import { useChat } from '@naveenkumar-developer/custom-chatbot';

function CustomChat() {
  const { messages, isTyping, send, reset } = useChat({
    welcomeMessage: 'Hello!',
    responses: [{ match: 'ping', reply: 'pong' }],
  });
  // ...
}
```

You can also pass a render function as `children` to `<ChatbotWidget>` to replace the inner chat body while keeping the floating launcher and window shell.

## Theming with CSS Variables

Override any `--cc-*` variable on `.cc-root` or via the widget's `style` prop:

- `--cc-primary`, `--cc-primary-contrast`
- `--cc-bg`, `--cc-text`, `--cc-muted`, `--cc-border`
- `--cc-bot-bg`, `--cc-input-bg`, `--cc-chip-bg`
- `--cc-header-bg`, `--cc-header-text`, `--cc-online`
- `--cc-radius`, `--cc-shadow`, `--cc-z`, `--cc-font`

## Props Reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `movable` | `boolean` | `false` | Allow dragging the launcher anywhere on screen |
| `position` | `'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `'bottom-right'` | Corner placement (or starting corner when `movable`) |
| `offset` | `number` | `24` | Distance in px from screen edge |
| `buttonSize` | `number` | `60` | Launcher diameter in px |
| `buttonIcon` / `buttonCloseIcon` | `string \| ReactNode` | Default SVG | Custom launcher icons |
| `windowWidth` / `windowHeight` | `number` | `380` / `560` | Chat window size in px (auto-clamped on small screens) |
| `title` | `string` | `'Chat'` | Header title |
| `theme` | `'light' \| 'dark'` | `'light'` | Built-in color theme |
| `welcomeMessage` | `string` | `'Hi! How can I help you today?'` | Initial bot message (`''` for none) |
| `placeholder` | `string` | `'Type a message…'` | Input placeholder |
| `quickReplies` | `string[]` | `[]` | Suggestion chips above the input |
| `responses` | `PredefinedResponse[]` | `[]` | Local match-and-reply rules |
| `fallbackMessage` | `string` | `"Sorry, I don't have an answer for that yet."` | Reply when nothing matches and API fails |
| `api` | `HttpApiConfig` | `undefined` | Simple GET/POST HTTP endpoint config |
| `onSend` | `SendHandler` | `undefined` | Custom reply handler (takes priority over `api`) |
| `strategy` | `'local-first' \| 'api-first'` | `'local-first'` | Lookup order between `responses` and API |
| `typingDelay` | `number` | `600` | Minimum typing indicator duration in ms |
| `showReset` | `boolean` | `false` | Show a reset conversation button in the header |
| `onReset` | `() => void` | `undefined` | Called after conversation reset |
| `allowEscapeClose` | `boolean` | `true` | Close chat window on `Escape` |
| `defaultOpen` / `open` / `onOpenChange` | `boolean` / `(open: boolean) => void` | `false` | Uncontrolled or controlled open state |
| `children` | `ReactNode \| ((ctx: ChatbotRenderContext) => ReactNode)` | `undefined` | Custom body content inside the chat window |

## Examples & Development

See [`examples/`](./examples) and [`playground/`](./playground) for working usage patterns.

```bash
npm run dev        # Start the interactive playground
npm run test:run   # Run unit and component tests
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript checks
npm run build      # Build ESM, CJS, UMD, CSS, and .d.ts files into dist/
```
