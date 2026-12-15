import { NextResponse } from 'next/server';
import { callLLM } from '@/lib/llm';
import { buildWordPrompt } from '@/lib/prompt';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const { word, sentence, feedbackLang } = await req.json();
    if (typeof word !== 'string' || !word.trim() || word.length > 40) {
      return NextResponse.json({ error: 'Invalid word.' }, { status: 400 });
    }
    const data = await callLLM({
      system: buildWordPrompt({ feedbackLang: feedbackLang === 'ar' ? 'ar' : 'en' }),
      temperature: 0.2,
      messages: [
        {
          role: 'user',
          content: `Word: "${word.trim()}"\nSentence: "${String(sentence || '').slice(0, 300)}"`,
        },
      ],
    });
    return NextResponse.json({
      word: String(data.word || word),
      lemma: String(data.lemma || word),
      article: String(data.article || ''),
      plural: String(data.plural || ''),
      pos: String(data.pos || ''),
      translation: String(data.translation || ''),
      note: String(data.note || ''),
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Lookup failed.' }, { status: 500 });
  }
}
