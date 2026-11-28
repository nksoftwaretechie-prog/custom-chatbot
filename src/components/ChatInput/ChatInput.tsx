import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

interface Props {
  placeholder?: string;
  /** Disables the Send button (e.g. while the bot is typing). */
  disabled?: boolean;
  onSend: (text: string) => void;
}

export function ChatInput({ placeholder = 'Type a message…', disabled, onSend }: Props) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const canSend = value.trim().length > 0 && !disabled;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    onSend(value);
    setValue('');
    inputRef.current?.focus();
  };

  return (
    <form className="cc-input" onSubmit={submit}>
      <input
        ref={inputRef}
        className="cc-input__field"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        maxLength={1000}
        aria-label="Message"
        autoComplete="off"
      />
      <button type="submit" className="cc-input__send" disabled={!canSend}>
        Send
      </button>
    </form>
  );
}
