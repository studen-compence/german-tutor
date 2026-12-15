'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

// German text-to-speech via speechSynthesis. Prefers natural/neural German voices when available.
export default function useSpeechSynthesis() {
  const [voices, setVoices] = useState([]);
  const [speakingId, setSpeakingId] = useState(null);
  const [supported, setSupported] = useState(true);
  const tokenRef = useRef(0);

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('de')));
    load();
    synth.addEventListener('voiceschanged', load);
    return () => {
      synth.removeEventListener('voiceschanged', load);
      synth.cancel();
    };
  }, []);

  const bestVoice = useCallback(() => {
    const rank = (v) =>
      (/natural|neural|online/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.lang === 'de-DE' ? 1 : 0);
    return [...voices].sort((a, b) => rank(b) - rank(a))[0];
  }, [voices]);

  const cancel = useCallback(() => {
    tokenRef.current++;
    window.speechSynthesis?.cancel();
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (text, { id = null, rate = 0.9, onEnd } = {}) => {
      const synth = window.speechSynthesis;
      if (!synth || !text) {
        onEnd?.();
        return;
      }
      synth.cancel();
      const token = ++tokenRef.current;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      u.rate = rate;
      const v = bestVoice();
      if (v) u.voice = v;
      u.onstart = () => token === tokenRef.current && setSpeakingId(id);
      const done = () => {
        if (token !== tokenRef.current) return;
        setSpeakingId(null);
        onEnd?.();
      };
      u.onend = done;
      u.onerror = done;
      synth.speak(u);
    },
    [bestVoice]
  );

  return { supported, speakingId, speak, cancel };
}
