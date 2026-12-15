// Provider-agnostic LLM helper. Switch with LLM_PROVIDER=gemini|openai in .env.local
const provider = () => (process.env.LLM_PROVIDER || 'gemini').toLowerCase();

const STARTER = 'Beginne das Gespräch.';

function normalize(messages) {
  const msgs = messages.map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));
  if (!msgs.length || msgs[0].role !== 'user') msgs.unshift({ role: 'user', content: STARTER });
  return msgs;
}

function parseJSON(text) {
  const cleaned = String(text || '').replace(/```json|```/gi, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const a = cleaned.indexOf('{');
    const b = cleaned.lastIndexOf('}');
    if (a !== -1 && b > a) return JSON.parse(cleaned.slice(a, b + 1));
    throw new Error('The AI returned an invalid response. Please try again.');
  }
}

async function callGemini({ system, messages, temperature }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('Missing GEMINI_API_KEY. Add it to .env.local and restart the dev server.');
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const generationConfig = { temperature, responseMimeType: 'application/json' };
  if (/2\.5-flash/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig,
      }),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Gemini error ${res.status}`);
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? '';
  return parseJSON(text);
}

async function callOpenAI({ system, messages, temperature }) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('Missing OPENAI_API_KEY. Add it to .env.local and restart the dev server.');
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `OpenAI error ${res.status}`);
  return parseJSON(data?.choices?.[0]?.message?.content);
}

export async function callLLM({ system, messages, temperature = 0.7 }) {
  const args = { system, messages: normalize(messages), temperature };
  return provider() === 'openai' ? callOpenAI(args) : callGemini(args);
}

export { STARTER };
