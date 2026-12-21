/** Brings a paragraph into focus word by word on load. Finishes in about a second. */
export function Words({ text }: { text: string }) {
  const parts = text.split(/(\s+)/);
  const step = Math.min(40, 1800 / parts.length);

  return parts.map((part, i) =>
    part.trim() ? (
      <span key={i} className="word" style={{ animationDelay: `${Math.round(200 + i * step * 0.5)}ms` }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
