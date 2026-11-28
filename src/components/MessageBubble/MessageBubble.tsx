import type { ChatMessage } from '../../types';

interface Props {
  message: ChatMessage;
}

export function MessageBubble({ message }: Props) {
  return (
    <div className={`cc-msg cc-msg--${message.role}`}>
      {/* Rendered as plain text, so a reply can never inject HTML. */}
      <div className="cc-bubble">{message.text}</div>
    </div>
  );
}
