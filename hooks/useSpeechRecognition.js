'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

// Wraps the Web Speech API. Tap start -> speak -> it stops on a pause (or on stop())
// and calls onFinal(transcript) once.
export default function useSpeechRecognition({ lang = 'de-DE', onFinal } = {}) {
  const recRef = useRef(null);
  const finalRef = useRef('');
  const onFinalRef = useRef(onFinal);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    onFinalRef.current = onFinal;
  });

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    const rec = new SR();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      finalRef.current = '';
      setInterim('');
      setError(null);
      setListening(true);
    };
    rec.onresult = (e) => {
      let interimText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalRef.current += t;
        else interimText += t;
      }
      setInterim(interimText || finalRef.current);
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed')
        setError('Microphone access is blocked. Allow it in your browser’s site settings.');
      else if (e.error === 'network') setError('Speech recognition needs an internet connection.');
      else setError(`Speech recognition error: ${e.error}`);
    };
    rec.onend = () => {
      setListening(false);
      setInterim('');
      const text = finalRef.current.trim();
      finalRef.current = '';
      if (text) onFinalRef.current?.(text);
    };

    recRef.current = rec;
    return () => {
      rec.onend = null;
      try {
        rec.abort();
      } catch {}
    };
  }, [lang]);

  const start = useCallback(() => {
    try {
      recRef.current?.start();
    } catch {}
  }, []);
  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {}
  }, []);

  return { supported, listening, interim, error, start, stop, clearError: () => setError(null) };
}
