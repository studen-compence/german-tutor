'use client';
import { Mic, Square } from 'lucide-react';

export default function MicButton({ listening, disabled, onClick }) {
  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      {listening && (
        <>
          <span className="mic-ring absolute inset-0 rounded-full bg-gold/60" />
          <span className="mic-ring delay absolute inset-0 rounded-full bg-gold/60" />
        </>
      )}
      <button
        onClick={onClick}
        disabled={disabled}
        aria-pressed={listening}
        aria-label={listening ? 'Stop and send' : 'Start speaking German'}
        className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full shadow-lg transition active:scale-95 disabled:opacity-40 ${
          listening ? 'bg-ink text-gold' : 'bg-gold text-ink hover:bg-gold-deep'
        }`}
      >
        {listening ? <Square size={22} fill="currentColor" /> : <Mic size={28} />}
      </button>
    </div>
  );
}
