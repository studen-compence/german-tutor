'use client';
import { useState } from 'react';
import { Eye, EyeOff, Trash2, Volume2 } from 'lucide-react';
import Sheet from './Sheet';

export default function ReviewSheet({ items, onDelete, onClear, onClose, onSpeak, lang }) {
  const [hidden, setHidden] = useState(false); // practice mode: hide the answers
  const [revealed, setRevealed] = useState({});
  const rtl = lang === 'ar';
  const show = (id) => !hidden || revealed[id];

  return (
    <Sheet title={`Review list (${items.length})`} onClose={onClose}>
      {items.length === 0 ? (
        <p className="py-6 text-center text-ink/60">
          Nothing saved yet. Tap the bookmark on a correction, or tap any word in the chat, to collect it here.
        </p>
      ) : (
        <>
          <div className="mb-3 flex gap-2">
            <button
              onClick={() => {
                setHidden((h) => !h);
                setRevealed({});
              }}
              className="flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-sm font-semibold"
            >
              {hidden ? <Eye size={15} /> : <EyeOff size={15} />} {hidden ? 'Show answers' : 'Practice mode'}
            </button>
            <button onClick={onClear} className="ml-auto text-sm font-semibold text-rose-deep">
              Clear all
            </button>
          </div>
          <ul className="space-y-2">
            {items.map((it) => (
              <li key={it.id} className="flex items-start gap-2 rounded-xl border border-ink/10 p-3">
                <button
                  className="flex-1 text-left"
                  onClick={() => setRevealed((r) => ({ ...r, [it.id]: !r[it.id] }))}
                  aria-label="Toggle answer"
                >
                  {it.type === 'mistake' ? (
                    <>
                      <div className="text-rose-deep line-through decoration-rose-deep/60">{it.wrong}</div>
                      <div className={`font-semibold text-mint ${show(it.id) ? '' : 'blur-sm select-none'}`}>{it.right}</div>
                      {show(it.id) && it.explanation && (
                        <div className="mt-1 text-sm text-ink/70" dir={rtl ? 'rtl' : 'ltr'}>
                          {it.explanation}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="font-display text-lg font-semibold">
                        {it.article ? `${it.article} ` : ''}
                        {it.lemma}
                      </div>
                      <div className={`text-ink/80 ${show(it.id) ? '' : 'blur-sm select-none'}`} dir={rtl ? 'rtl' : 'ltr'}>
                        {it.translation}
                      </div>
                    </>
                  )}
                </button>
                <button
                  onClick={() => onSpeak(it.type === 'mistake' ? it.right : `${it.article} ${it.lemma}`)}
                  aria-label="Listen"
                  className="rounded-full p-2 hover:bg-paper"
                >
                  <Volume2 size={16} />
                </button>
                <button onClick={() => onDelete(it.id)} aria-label="Delete" className="rounded-full p-2 hover:bg-paper">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  );
}
