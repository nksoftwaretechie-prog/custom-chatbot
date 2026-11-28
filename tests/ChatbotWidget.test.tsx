import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ChatbotWidget } from '../src';

describe('ChatbotWidget', () => {
  it('toggles open and closed from the floating launcher button', () => {
    render(<ChatbotWidget title="Support" welcomeMessage="Hello!" />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const launcher = screen.getByRole('button', { name: 'Open chat' });
    fireEvent.click(launcher);
    expect(screen.getByRole('dialog', { name: 'Support' })).toBeInTheDocument();
    expect(screen.getByText('Hello!')).toBeInTheDocument();

    fireEvent.click(launcher);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on Escape key when allowEscapeClose is enabled', () => {
    render(<ChatbotWidget defaultOpen title="Support" />);

    const dialog = screen.getByRole('dialog', { name: 'Support' });
    fireEvent.keyDown(dialog, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('sends a message and renders predefined response', async () => {
    render(
      <ChatbotWidget
        defaultOpen
        typingDelay={0}
        responses={[{ match: 'pricing', reply: 'It starts free!' }]}
      />
    );

    const input = screen.getByRole('textbox', { name: 'Message' });
    fireEvent.change(input, { target: { value: 'What is the pricing?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(screen.getByText('What is the pricing?')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('It starts free!')).toBeInTheDocument();
    });
  });

  it('sends quick reply chips and resets conversation when showReset is true', async () => {
    const onReset = vi.fn();
    render(
      <ChatbotWidget
        defaultOpen
        typingDelay={0}
        welcomeMessage="Hi!"
        quickReplies={['Help']}
        responses={[{ match: 'help', reply: 'How can I assist?' }]}
        showReset
        onReset={onReset}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Help' }));
    await waitFor(() => {
      expect(screen.getByText('How can I assist?')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Reset conversation' }));
    expect(onReset).toHaveBeenCalledOnce();
    expect(screen.queryByText('How can I assist?')).not.toBeInTheDocument();
    expect(screen.getByText('Hi!')).toBeInTheDocument();
  });

  it('supports controlled open state and custom children render prop', () => {
    const onOpenChange = vi.fn();
    render(
      <ChatbotWidget open onOpenChange={onOpenChange} welcomeMessage="Custom welcome">
        {({ messages, close }) => (
          <div>
            <span data-testid="msg-count">{messages.length}</span>
            <button type="button" onClick={close}>
              Custom Close
            </button>
          </div>
        )}
      </ChatbotWidget>
    );

    expect(screen.getByTestId('msg-count')).toHaveTextContent('1');
    fireEvent.click(screen.getByRole('button', { name: 'Custom Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
