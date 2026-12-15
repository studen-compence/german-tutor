'use client';
import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, Loader2, Volume2 } from 'lucide-react';
import Sheet from './Sheet';

export default function WordSheet({ word, sentence, lang, onClose, onSave, saved, onSpeak }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setData(null);
    setError('');
    fetch('/api/word', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word, sentence, feedbackLang: lang }),
    })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || 'Lookup failed');
        if (alive) setData(j);
      })
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [word, sentence, lang]);

  const rtl = lang === 'ar';
  const display = data ? `${data.article ? data.article + ' ' : ''}${data.lemma}` : word;

  return (
    <Sheet title="Word" onClose={onClose}>
      <div className="flex items-center gap-3">
        <div className="flex-1 font-display text-3xl font-semibold">{display}</div>
        <button onClick={() => onSpeak(display)} aria-label="Hear the word" className="rounded-full bg-paper p-3">
          <Volume2 size={20} />
        </button>
      </div>

      {!data && !error && (
        <div className="mt-6 flex items-center gap-2 text-ink/60">
          <Loader2 className="animate-spin" size={18} /> Looking it up…
        </div>
      )}
      {error && <p className="mt-4 rounded-xl bg-rose-soft p-3 text-sm text-rose-deep">{error}</p>}

      {data && (
        <div className="mt-4 space-y-3" dir={rtl ? 'rtl' : 'ltr'}>
          <p className="text-2xl">{data.translation}</p>
          <p className="text-sm text-ink/60">
            {[data.pos, data.plural && `Plural: ${data.plural}`, data.lemma !== data.word && `from “${data.word}”`]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {data.note && <p className="rounded-xl bg-gold-soft p-3 text-sm">{data.note}</p>}
          <button
            onClick={() => onSave(data)}
            disabled={saved(data)}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-night py-3 font-semibold text-white disabled:bg-mint"
          >
            {saved(data) ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            {saved(data) ? 'Saved to review list' : 'Save to review list'}
          </button>
        </div>
      )}
    </Sheet>
  );
}
