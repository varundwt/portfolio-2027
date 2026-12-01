export function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1" role="status" aria-label="Typing">
      {[0, 1, 2].map((i) => (
        <span key={i} aria-hidden className="size-1.5 animate-bounce-dot rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}
