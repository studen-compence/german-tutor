'use client';
import { Volume2 } from 'lucide-react';
import GermanText from './GermanText';
import CorrectionCard from './CorrectionCard';

export default function ChatMessage({ msg, lang, speaking, onSpeak, onWordClick, onSaveMistake, isSaved }) {
  if (msg.role === 'assistant') {
    return (
      <div className="flex max-w-[88%] flex-col items-start gap-1">
        <div className="rounded-2xl rounded-bl-md bg-white px-4 py-3 text-[17px] leading-relaxed shadow-sm">
          <GermanText text={msg.text} onWordClick={onWordClick} />
        </div>
        <button
          onClick={() => onSpeak(msg.text, msg.id)}
          className={`ml-1 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold hover:bg-white ${
            speaking ? 'text-gold-deep' : 'text-ink/60'
          }`}
        >
          <Volume2 size={14} className={speaking ? 'animate-pulse' : ''} />
          {speaking ? 'Playing…' : 'Replay audio'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-end">
      <div className="max-w-[88%] rounded-2xl rounded-br-md bg-night px-4 py-3 text-[17px] leading-relaxed text-white">
        <GermanText text={msg.text} onWordClick={onWordClick} />
      </div>
      {msg.correction && (
        <CorrectionCard
          correction={msg.correction}
          lang={lang}
          onSaveMistake={onSaveMistake}
          isSaved={isSaved}
          onSpeak={(t) => onSpeak(t, `${msg.id}-better`)}
        />
      )}
    </div>
  );
}
