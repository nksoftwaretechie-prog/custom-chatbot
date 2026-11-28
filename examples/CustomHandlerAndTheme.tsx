import type { CSSProperties } from 'react';
import { ChatbotWidget, useChat } from '../src';
import type { SendHandler } from '../src';
import '../src/styles/widget.css';

const customSend: SendHandler = async (message, history, signal) => {
  const res = await fetch('/api/custom-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, turnCount: history.length }),
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { answer: string };
  return data.answer;
};

const customThemeStyle = {
  '--cc-primary': '#0f766e',
  '--cc-primary-contrast': '#ffffff',
  '--cc-radius': '20px',
} as CSSProperties;

export function CustomStyledWidget() {
  return (
    <ChatbotWidget
      title="Custom Brand Bot"
      style={customThemeStyle}
      onSend={customSend}
      showReset
    />
  );
}

export function HeadlessChatExample() {
  const { messages, isTyping, send, reset } = useChat({
    welcomeMessage: 'Headless mode ready!',
    responses: [{ match: 'ping', reply: 'pong' }],
  });

  return (
    <div>
      <button type="button" onClick={() => void send('ping')} disabled={isTyping}>
        Send ping
      </button>
      <button type="button" onClick={reset}>
        Reset
      </button>
      <ul>
        {messages.map((m) => (
          <li key={m.id}>
            <strong>{m.role}:</strong> {m.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
