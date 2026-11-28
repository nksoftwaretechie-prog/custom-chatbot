import { ChatbotWidget } from '../src';
import '../src/styles/widget.css';

export function HttpBackendBot() {
  return (
    <ChatbotWidget
      title="AI Assistant"
      theme="dark"
      strategy="api-first"
      responses={[
        {
          match: ['hours', 'open'],
          reply: 'Our support team is available Mon–Fri, 9am–6pm UTC.',
        },
      ]}
      api={{
        url: 'https://api.example.com/v1/chat',
        method: 'POST',
        headers: {
          Authorization: 'Bearer YOUR_TOKEN',
        },
        buildBody: (message, history) => ({
          prompt: message,
          messages: history.map(({ role, text }) => ({ role, text })),
        }),
        parseResponse: (data) => {
          const payload = data as { choices?: Array<{ text?: string }> };
          return payload.choices?.[0]?.text;
        },
        timeoutMs: 10000,
      }}
      onError={(err) => {
        console.error('Chat API error:', err);
      }}
    />
  );
}
