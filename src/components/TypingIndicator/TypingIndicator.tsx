export function TypingIndicator() {
  return (
    <div className="cc-msg cc-msg--bot" aria-label="Bot is typing">
      <div className="cc-bubble cc-typing" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
