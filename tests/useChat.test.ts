import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useChat } from '../src';

describe('useChat', () => {
  it('initializes with welcomeMessage and ignores blank sends', async () => {
    const { result } = renderHook(() =>
      useChat({ welcomeMessage: 'Welcome!', typingDelay: 0 })
    );

    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0]).toMatchObject({ role: 'bot', text: 'Welcome!' });

    await act(async () => {
      await result.current.send('   ');
    });

    expect(result.current.messages).toHaveLength(1);
  });

  it('passes prior history (without current message) to handler and resets cleanly', async () => {
    const handler = vi.fn().mockResolvedValue('API reply');
    const { result } = renderHook(() =>
      useChat({ welcomeMessage: 'Hey', handler, typingDelay: 0 })
    );

    await act(async () => {
      await result.current.send('Question 1');
    });

    expect(handler).toHaveBeenCalledOnce();
    const [msg, history] = handler.mock.calls[0] as [string, Array<{ text: string }>];
    expect(msg).toBe('Question 1');
    expect(history).toHaveLength(1);
    expect(history[0].text).toBe('Hey');

    expect(result.current.messages.map((m) => m.text)).toEqual([
      'Hey',
      'Question 1',
      'API reply',
    ]);

    act(() => {
      result.current.reset();
    });

    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0].text).toBe('Hey');
    expect(result.current.isTyping).toBe(false);
  });
});
