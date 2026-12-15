'use client';
import { Play } from 'lucide-react';
import { FEEDBACK_LANGS, LEVELS, SCENARIOS } from '@/lib/constants';

function Toggle({ checked, onChange, label, hint }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl py-2 text-left"
    >
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-xs text-ink/60">{hint}</span>
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-night' : 'bg-ink/20'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

export default function SettingsPanel({ settings, update, onStart, startLabel }) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-2 text-sm font-semibold">Your level</h3>
        <div className="grid grid-cols-4 gap-2">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              onClick={() => update({ level: l.id })}
              aria-pressed={settings.level === l.id}
              className={`rounded-xl border px-2 py-2.5 text-center transition ${
                settings.level === l.id ? 'border-night bg-night text-white' : 'border-ink/15 bg-white hover:border-night'
              }`}
            >
              <span className="block font-display text-lg font-semibold leading-none">{l.label}</span>
              <span className="mt-1 block text-[11px] opacity-70">{l.hint}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Scenario</h3>
        <div className="space-y-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => update({ scenarioId: s.id })}
              aria-pressed={settings.scenarioId === s.id}
              className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                settings.scenarioId === s.id ? 'border-night bg-night/5 ring-1 ring-night' : 'border-ink/15 bg-white hover:border-night'
              }`}
            >
              <span className="block text-sm font-semibold">{s.title}</span>
              <span className="block text-xs text-ink/60">{s.blurb}</span>
            </button>
          ))}
          <div
            className={`rounded-xl border px-3 py-2.5 transition ${
              settings.scenarioId === 'custom' ? 'border-night bg-night/5 ring-1 ring-night' : 'border-ink/15 bg-white'
            }`}
          >
            <label htmlFor="custom-scenario" className="block text-sm font-semibold">
              Your own scenario
            </label>
            <input
              id="custom-scenario"
              value={settings.customScenario}
              maxLength={200}
              onFocus={() => update({ scenarioId: 'custom' })}
              onChange={(e) => update({ scenarioId: 'custom', customScenario: e.target.value })}
              placeholder="e.g. Renting a flat in Berlin"
              className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-2.5 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Feedback language</h3>
        <div className="grid grid-cols-2 gap-2">
          {FEEDBACK_LANGS.map((f) => (
            <button
              key={f.id}
              onClick={() => update({ feedbackLang: f.id })}
              aria-pressed={settings.feedbackLang === f.id}
              className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                settings.feedbackLang === f.id ? 'border-night bg-night text-white' : 'border-ink/15 bg-white hover:border-night'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <section className="divide-y divide-ink/10">
        <Toggle
          checked={settings.autoSpeak}
          onChange={(v) => update({ autoSpeak: v })}
          label="Speak replies aloud"
          hint="The tutor reads each answer in German"
        />
        <Toggle
          checked={settings.autoListen}
          onChange={(v) => update({ autoListen: v })}
          label="Auto-listen"
          hint="The mic opens again after the tutor finishes speaking"
        />
      </section>

      <button
        onClick={onStart}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gold py-3.5 font-display text-lg font-semibold text-ink shadow hover:bg-gold-deep"
      >
        <Play size={18} fill="currentColor" /> {startLabel}
      </button>
    </div>
  );
}
