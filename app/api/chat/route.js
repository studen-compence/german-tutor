import { NextResponse } from 'next/server';
import { callLLM, STARTER } from '@/lib/llm';
import { buildTutorPrompt, resolveScenario } from '@/lib/prompt';

export const runtime = 'nodejs';

const LEVELS = ['A1', 'A2', 'B1', 'B2'];

export async function POST(req) {
  try {
    const body = await req.json();
    const level = LEVELS.includes(body.level) ? body.level : 'A1';
    const feedbackLang = body.feedbackLang === 'ar' ? 'ar' : 'en';
    const history = Array.isArray(body.messages) ? body.messages.slice(-14) : [];
    const messages = history
      .filter((m) => m && typeof m.content === 'string' && m.content.trim())
      .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content.slice(0, 1000) }));

    const system = buildTutorPrompt({
      level,
      feedbackLang,
      scenario: resolveScenario(body.scenarioId, body.customScenario),
    });

    const isStart = messages.length === 0;
    const data = await callLLM({ system, messages: isStart ? [{ role: 'user', content: STARTER }] : messages });

    const c = data.correction || {};
    const correction = isStart
      ? null
      : {
          has_mistakes: !!c.has_mistakes,
          feedback: String(c.feedback || ''),
          better_phrasing: String(c.better_phrasing || ''),
          mistakes: (Array.isArray(c.mistakes) ? c.mistakes : []).slice(0, 4).map((m) => ({
            wrong: String(m.wrong || ''),
            right: String(m.right || ''),
            explanation: String(m.explanation || ''),
          })),
        };

    const reply = String(data.reply || '').trim();
    if (!reply) throw new Error('The AI returned an empty reply. Please try again.');
    return NextResponse.json({ reply, correction });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Something went wrong.' }, { status: 500 });
  }
}
