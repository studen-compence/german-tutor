'use client';

const TOKEN = /([\p{L}][\p{L}'’-]*)/u;

// Renders text with every German word tappable.
export default function GermanText({ text, onWordClick }) {
  const parts = text.split(TOKEN);
  return (
    <span>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span
            key={i}
            role="button"
            tabIndex={0}
            className="word"
            onClick={() => onWordClick(p, text)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onWordClick(p, text)}
          >
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </span>
  );
}
