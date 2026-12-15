'use client';
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, BookMarked, RotateCcw, Send, Settings2 } from 'lucide-react';
import ChatMessage from '@/components/ChatMessage';
import MicButton from '@/components/MicButton';
import ReviewSheet from '@/components/ReviewSheet';
import SettingsPanel from '@/components/SettingsPanel';
import Sheet from '@/components/Sheet';
import WordSheet from '@/components/WordSheet';
import useLocalStorage from '@/hooks/useLocalStorage';
import useSpeechRecognition from '@/hooks/useSpeechRecognition';
import useSpeechSynthesis from '@/hooks/useSpeechSynthesis';
import { LEVELS, SCENARIOS } from '@/lib/constants';

const DEFAULTS = {
  level: 'A1',
  scenarioId: 'smalltalk',
  customScenario: '',
  feedbackLang: 'en',
  autoSpeak: true,
  autoListen: false,
};

const uid = () => Math.random().toString(36).slice(2, 10);
const mistakeKey = (m) => `m:${m.wrong.toLowerCase()}>${m.right.toLowerCase()}`;
const wordKey = (d) => `w:${d.lemma.toLowerCase()}`;

export default function Page() {
  const [stored, setStored] = useLocalStorage('dt:settings', DEFAULTS);
  const [review, setReview] = useLocalStorage('dt:review', []);
  const settings = { ...DEFAULTS, ...stored };
  const update = (patch) => setStored((s) => ({ ...DEFAULTS, ...s, ...patch }));

  const [messages, setMessages] = useState([]);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [panel, setPanel] = useState(null); // 'settings' | 'review' | null
  const [wordCtx, setWordCtx] = useState(null);

  const settingsRef = useRef(settings);
  const messagesRef = useRef(messages);
  const loadingRef = useRef(loading);
  const sttRef = useRef(null);
  const bottomRef = useRef(null);
  settingsRef.current = settings;
  messagesRef.current = messages;
  loadingRef.current = loading;

  const tts = useSpeechSynthesis();
  const stt = useSpeechRecognition({ lang: 'de-DE', onFinal: (t) => send(t) });
  sttRef.current = stt;

  const rate = () => LEVELS.find((l) => l.id === settingsRef.current.level)?.rate ?? 0.9;
  const speak = (text, id, onEnd) => tts.speak(text, { id, rate: rate(), onEnd });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, stt.interim]);

  async function requestTurn(history) {
    setLoading(true);
    setError('');
    try {
      const s = settingsRef.current;
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.text })),
          level: s.level,
          scenarioId: s.scenarioId,
          customScenario: s.customScenario,
          feedbackLang: s.feedbackLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      return data;
    } finally {
      setLoading(false);
    }
  }

  function afterReply(aiMsg) {
    const listen = () => {
      if (settingsRef.current.autoListen && sttRef.current.supported) {
        tts.cancel();
        sttRef.current.start();
      }
    };
    if (settingsRef.current.autoSpeak) speak(aiMsg.text, aiMsg.id, listen);
    else listen();
  }

  async function send(raw) {
    const text = (raw || '').trim();
    if (!text || loadingRef.current) return;
    tts.cancel();
    const userMsg = { id: uid(), role: 'user', text };
    const history = [...messagesRef.current, userMsg];
    setMessages(history);
    setInput('');
    try {
      const data = await requestTurn(history);
      const aiMsg = { id: uid(), role: 'assistant', text: data.reply };
      setMessages((prev) => [...prev.map((m) => (m.id === userMsg.id ? { ...m, correction: data.correction } : m)), aiMsg]);
      afterReply(aiMsg);
    } catch (e) {
      setError(e.message);
    }
  }

  async function startConversation() {
    tts.cancel();
    sttRef.current.stop();
    setPanel(null);
    setMessages([]);
    messagesRef.current = [];
    setStarted(true);
    try {
      const data = await requestTurn([]);
      const aiMsg = { id: uid(), role: 'assistant', text: data.reply };
      setMessages([aiMsg]);
      afterReply(aiMsg);
    } catch (e) {
      setError(e.message);
    }
  }

  function onMic() {
    if (stt.listening) return stt.stop();
    tts.cancel();
    stt.clearError();
    stt.start();
  }

  const saveMistake = (m) =>
    setReview((r) =>
      r.some((x) => x.key === mistakeKey(m))
        ? r
        : [{ id: uid(), key: mistakeKey(m), type: 'mistake', ...m, createdAt: Date.now() }, ...r]
    );
  const saveWord = (d) =>
    setReview((r) =>
      r.some((x) => x.key === wordKey(d)) ? r : [{ id: uid(), key: wordKey(d), type: 'word', ...d, createdAt: Date.now() }, ...r]
    );
  const isSaved = (key) => review.some((r) => r.key === key);

  const level = LEVELS.find((l) => l.id === settings.level);
  const scenarioTitle =
    settings.scenarioId === 'custom'
      ? settings.customScenario || 'Custom scenario'
      : SCENARIOS.find((s) => s.id === settings.scenarioId)?.title;
  const shownError = error || stt.error;

  return (
    <main className="mx-auto flex h-[100dvh] max-w-2xl flex-col">
      <header className="flex items-center gap-1 px-4 py-3">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-bold leading-none">Gespräch</h1>
          <p className="mt-1 truncate text-xs text-ink/60">
            {level?.label} · {scenarioTitle}
          </p>
        </div>
        <button onClick={() => setPanel('review')} aria-label="Review list" className="relative rounded-full p-2.5 hover:bg-white">
          <BookMarked size={21} />
          {review.length > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold">
              {review.length}
            </span>
          )}
        </button>
        {started && (
          <button onClick={startConversation} aria-label="Restart conversation" className="rounded-full p-2.5 hover:bg-white">
            <RotateCcw size={20} />
          </button>
        )}
        <button onClick={() => setPanel('settings')} aria-label="Settings" className="rounded-full p-2.5 hover:bg-white">
          <Settings2 size={21} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {!started ? (
          <div className="pb-8 pt-4">
            <h2 className="font-display text-4xl font-bold leading-tight">Sprich einfach los.</h2>
            <p className="mb-6 mt-2 max-w-md text-ink/70">
              Talk out loud, get a German reply, and see exactly what to fix after every sentence.
            </p>
            <SettingsPanel settings={settings} update={update} onStart={startConversation} startLabel="Start conversation" />
          </div>
        ) : (
          <div className="flex flex-col gap-4 pt-2">
            {messages.map((m) => (
              <ChatMessage
                key={m.id}
                msg={m}
                lang={settings.feedbackLang}
                speaking={tts.speakingId === m.id}
                onSpeak={(t, id) => speak(t, id)}
                onWordClick={(word, sentence) => setWordCtx({ word, sentence })}
                onSaveMistake={saveMistake}
                isSaved={(m2) => isSaved(mistakeKey(m2))}
              />
            ))}
            {loading && (
              <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 shadow-sm" aria-label="Tutor is typing">
                <span className="dot h-2 w-2 rounded-full bg-ink/50" />
                <span className="dot h-2 w-2 rounded-full bg-ink/50" />
                <span className="dot h-2 w-2 rounded-full bg-ink/50" />
              </div>
            )}
            {stt.listening && (
              <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-md border border-dashed border-night/40 px-4 py-3 text-[17px] text-night/70">
                {stt.interim || 'Ich höre zu…'}
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {started && (
        <footer className="border-t border-ink/10 bg-paper px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          {shownError && (
            <div role="alert" className="mb-2 flex items-start gap-2 rounded-xl bg-rose-soft p-2.5 text-sm text-rose-deep">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span className="flex-1">{shownError}</span>
              <button onClick={() => { setError(''); stt.clearError(); }} className="font-semibold">
                OK
              </button>
            </div>
          )}
          {!stt.supported && (
            <p className="mb-2 text-xs text-ink/60">Voice input isn’t supported in this browser. Use Chrome, Edge or Safari, or type below.</p>
          )}
          <div className="flex items-center gap-2">
            <form
              className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-ink/15 bg-white py-1.5 pl-4 pr-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Auf Deutsch schreiben…"
                lang="de"
                aria-label="Type your message in German"
                className="min-w-0 flex-1 bg-transparent py-1.5 text-base outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send"
                className="rounded-full bg-night p-2.5 text-white disabled:opacity-30"
              >
                <Send size={18} />
              </button>
            </form>
            <MicButton listening={stt.listening} disabled={!stt.supported || loading} onClick={onMic} />
          </div>
        </footer>
      )}

      {panel === 'settings' && (
        <Sheet title="Settings" onClose={() => setPanel(null)}>
          <SettingsPanel settings={settings} update={update} onStart={startConversation} startLabel="Restart with these settings" />
        </Sheet>
      )}
      {panel === 'review' && (
        <ReviewSheet
          items={review}
          lang={settings.feedbackLang}
          onClose={() => setPanel(null)}
          onDelete={(id) => setReview((r) => r.filter((x) => x.id !== id))}
          onClear={() => setReview([])}
          onSpeak={(t) => speak(t, null)}
        />
      )}
      {wordCtx && (
        <WordSheet
          word={wordCtx.word}
          sentence={wordCtx.sentence}
          lang={settings.feedbackLang}
          onClose={() => setWordCtx(null)}
          onSave={saveWord}
          saved={(d) => isSaved(wordKey(d))}
          onSpeak={(t) => speak(t, null)}
        />
      )}
    </main>
  );
}
