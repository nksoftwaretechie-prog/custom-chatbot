import { ChatbotWidget } from '../src';
import type { PredefinedResponse } from '../src';
import '../src/styles/widget.css';

const faqResponses: PredefinedResponse[] = [
  {
    match: ['pricing', 'cost', 'plan'],
    reply: 'Starter is free, and Pro is $19/month.',
  },
  {
    match: /^(hi|hello|hey)\b/i,
    reply: ['Hi there! How can I help?', 'Hello! Ask me anything about our product.'],
  },
];

export function BasicLocalBot() {
  return (
    <ChatbotWidget
      title="Support Assistant"
      position="bottom-right"
      movable
      theme="light"
      welcomeMessage="Welcome! Ask about pricing or say hello."
      quickReplies={['Pricing', 'Hello']}
      responses={faqResponses}
      fallbackMessage="I didn't catch that. Try clicking one of the quick replies."
      showReset
    />
  );
}
