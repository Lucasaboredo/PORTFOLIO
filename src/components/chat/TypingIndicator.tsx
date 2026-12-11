/** Indicador animado mientras el asistente prepara la respuesta. */
export function TypingIndicator({ label }: { label: string }) {
  return (
    <div className="mono flex items-center gap-2 text-muted" role="status">
      <span className="flex items-end gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="ask-dot inline-block size-1.5 rounded-full bg-accent" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </span>
      <span>{label}</span>
    </div>
  );
}
