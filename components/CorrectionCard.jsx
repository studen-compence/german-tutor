'use client';
import { useState } from 'react';
import { Bookmark, BookmarkCheck, ChevronDown, Lightbulb, PartyPopper, Volume2 } from 'lucide-react';

export default function CorrectionCard({ correction, lang, onSaveMistake, isSaved, onSpeak }) {
  const good = !correction.has_mistakes;
  const [open, setOpen] = useState(!good);
  const rtl = lang === 'ar';
  const Icon = good ? PartyPopper : Lightbulb;

  return (
    <div
      className={`mt-2 w-full max-w-[92%] self-end overflow-hidden rounded-2xl border text-sm ${
        good ? 'border-mint/30 bg-mint-soft' : 'border-gold/50 bg-gold-soft'
      }`}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2 text-left font-semibold"
      >
        <Icon size={16} className={good ? 'text-mint' : 'text-gold-deep'} />
        <span className="flex-1">{good ? 'Sehr gut!' : 'Grammar & Tip'}</span>
        <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="space-y-3 px-3 pb-3" dir={rtl ? 'rtl' : 'ltr'}>
          {correction.feedback && <p className="leading-relaxed">{correction.feedback}</p>}

          {correction.mistakes.length > 0 && (
            <ul className="space-y-2" dir="ltr">
              {correction.mistakes.map((m, i) => {
                const saved = isSaved(m);
                return (
                  <li key={i} className="rounded-xl bg-white/80 p-2.5">
                    <div className="flex items-start gap-2">
                      <div className="flex-1 leading-snug">
                        <span className="text-rose-deep line-through decoration-rose-deep/60">{m.wrong}</span>
                        <span className="mx-1.5 text-ink/40">→</span>
                        <span className="font-semibold text-mint">{m.right}</span>
                      </div>
                      <button
                        onClick={() => onSaveMistake(m)}
                        disabled={saved}
                        aria-label={saved ? 'Saved to review list' : 'Save to review list'}
                        className="rounded-full p-1.5 hover:bg-paper disabled:text-mint"
                      >
                        {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                      </button>
                    </div>
                    {m.explanation && (
                      <p className="mt-1 text-ink/70" dir={rtl ? 'rtl' : 'ltr'}>
                        {m.explanation}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {correction.better_phrasing && (
            <div className="flex items-start gap-2 rounded-xl bg-white/80 p-2.5" dir="ltr">
              <div className="flex-1">
                <div className="text-xs font-semibold text-ink/60">{good ? 'Another way to say it' : 'More natural'}</div>
                <div className="font-medium">{correction.better_phrasing}</div>
              </div>
              <button
                onClick={() => onSpeak(correction.better_phrasing)}
                aria-label="Hear this sentence"
                className="rounded-full p-1.5 hover:bg-paper"
              >
                <Volume2 size={17} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
