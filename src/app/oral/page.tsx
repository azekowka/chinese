"use client";
import { useEffect, useRef, useState } from "react";
import { ORAL_QUESTIONS } from "@/data/oral";
import { update, useProgress } from "@/lib/store";
import type { Profile } from "@/lib/store";
import { speak, stopSpeaking } from "@/lib/tts";
import {
  EMPTY_PROFILE,
  NATIONALITIES,
  JOBS,
  HOBBIES,
  DRINKS,
  MEMBERS,
  buildSelfIntro,
  modelAnswer,
  autoFamilyCount,
  familyCount,
} from "@/lib/selfIntro";
import { Speak } from "@/components/Speak";

export default function OralPage() {
  const p = useProgress();
  const profile: Profile = { ...EMPTY_PROFILE, ...(p.profile ?? {}) };
  const set = (patch: Partial<Profile>) =>
    update((s) => {
      s.profile = { ...EMPTY_PROFILE, ...(s.profile ?? {}), ...patch };
    });
  const intro = buildSelfIntro(profile);
  const [tab, setTab] = useState<"intro" | "qa">("intro");
  return (
    <div>
      <h1 className="page">🗣️ Oral practice</h1>
      <div className="mb-3 flex gap-1">
        <button className={`btn ${tab === "intro" ? "btn-primary" : ""}`} onClick={() => setTab("intro")}>
          Self-intro builder
        </button>
        <button className={`btn ${tab === "qa" ? "btn-primary" : ""}`} onClick={() => setTab("qa")}>
          Teacher Q&amp;A
        </button>
      </div>
      {tab === "intro" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Form profile={profile} set={set} />
          <IntroView intro={intro} />
        </div>
      ) : (
        <QA profile={profile} />
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
    </label>
  );
}
const inputCls = "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-600 dark:bg-slate-900";

function Select({ value, onChange, options, placeholder }: { value: string; onChange: (v: string) => void; options: { zh: string; pinyin: string; en: string }[]; placeholder: string }) {
  return (
    <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.zh} value={o.zh}>
          {o.zh} {o.pinyin} — {o.en}
        </option>
      ))}
    </select>
  );
}

function Form({ profile, set }: { profile: Profile; set: (p: Partial<Profile>) => void }) {
  const auto = autoFamilyCount(profile);
  const n = familyCount(profile);
  return (
    <div className="card space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Field label="Surname (Chinese characters, or your own name in Latin letters)">
          <input className={inputCls} value={profile.surname} onChange={(e) => set({ surname: e.target.value })} placeholder="e.g. 王 or Smith" />
        </Field>
        <Field label="Full name">
          <input className={inputCls} value={profile.fullname} onChange={(e) => set({ fullname: e.target.value })} placeholder="e.g. 王朋 or Anna Smith" />
        </Field>
        <Field label="Surname pinyin (only for a Chinese name)">
          <input className={inputCls} value={profile.surnamePinyin} onChange={(e) => set({ surnamePinyin: e.target.value })} placeholder="e.g. wáng" />
        </Field>
        <Field label="Full-name pinyin (only for a Chinese name)">
          <input className={inputCls} value={profile.namePinyin} onChange={(e) => set({ namePinyin: e.target.value })} placeholder="e.g. wáng péng" />
        </Field>
      </div>
      <Field label="Nationality">
        <Select value={profile.nationality} onChange={(v) => set({ nationality: v })} options={NATIONALITIES} placeholder="—" />
      </Field>
      <div>
        <p className="mb-1 text-sm font-medium">Family members</p>
        <div className="flex flex-wrap gap-3 text-sm">
          {MEMBERS.map((m) =>
            m === "爸爸" || m === "妈妈" ? (
              <label key={m} className="flex items-center gap-1">
                <input type="checkbox" className="h-5 w-5" checked={profile.parents[m]} onChange={(e) => set({ parents: { ...profile.parents, [m]: e.target.checked } })} />
                <span className="zh text-lg">{m}</span>
              </label>
            ) : (
              <label key={m} className="flex items-center gap-1">
                <span className="zh text-lg">{m}</span>
                <input
                  type="number"
                  min={0}
                  max={9}
                  className="min-h-11 w-16 rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-600 dark:bg-slate-900"
                  value={profile.siblings[m]}
                  onChange={(e) => set({ siblings: { ...profile.siblings, [m]: Math.max(0, Math.min(9, Number(e.target.value) || 0)) } })}
                />
              </label>
            ),
          )}
        </div>
      </div>
      <Field label={`Number of people in your family (auto: ${auto})`}>
        <input className={inputCls} type="number" min={1} max={20} value={profile.familyCount} placeholder={String(auto)} onChange={(e) => set({ familyCount: e.target.value })} />
        {n !== auto && <span className="text-xs text-amber-700">⚠️ The members you ticked + you = {auto}.</span>}
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Father's job">
          <Select value={profile.fatherJob} onChange={(v) => set({ fatherJob: v })} options={JOBS} placeholder="(leave out)" />
        </Field>
        <Field label="Mother's job">
          <Select value={profile.motherJob} onChange={(v) => set({ motherJob: v })} options={JOBS} placeholder="(leave out)" />
        </Field>
        <Field label="Birthday month">
          <input className={inputCls} type="number" min={1} max={12} value={profile.month} onChange={(e) => set({ month: e.target.value })} />
        </Field>
        <Field label="Birthday day">
          <input className={inputCls} type="number" min={1} max={31} value={profile.day} onChange={(e) => set({ day: e.target.value })} />
        </Field>
        <Field label="Age">
          <input className={inputCls} type="number" min={1} max={99} value={profile.age} onChange={(e) => set({ age: e.target.value })} />
        </Field>
        <Field label="Favourite drink">
          <Select value={profile.drink} onChange={(v) => set({ drink: v })} options={DRINKS} placeholder="(leave out)" />
        </Field>
        <Field label="Hobby 1 (常常…)">
          <Select value={profile.hobby1} onChange={(v) => set({ hobby1: v })} options={HOBBIES} placeholder="(leave out)" />
        </Field>
        <Field label="Hobby 2 (也喜欢…)">
          <Select value={profile.hobby2} onChange={(v) => set({ hobby2: v })} options={HOBBIES} placeholder="(leave out)" />
        </Field>
      </div>
    </div>
  );
}

function IntroView({ intro }: { intro: ReturnType<typeof buildSelfIntro> }) {
  const [shadow, setShadow] = useState<number | null>(null);
  const [showPy, setShowPy] = useState(true);
  const full = intro.map((s) => s.zh).join("");
  return (
    <div className="card">
      <div className="mb-2 flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => speak(full)}>
          🔊 Read aloud
        </button>
        <button className="btn" onClick={() => speak(full, { rate: 0.55 })}>
          🐢 Slow
        </button>
        <button className="btn" onClick={() => setShadow(0)}>
          🎯 Shadowing
        </button>
        <button className="btn" onClick={() => setShowPy((s) => !s)}>
          {showPy ? "Hide" : "Show"} pinyin
        </button>
        <button className="btn" onClick={stopSpeaking}>
          ⏹
        </button>
      </div>
      {shadow !== null ? (
        <Shadowing intro={intro} i={shadow} setI={setShadow} />
      ) : (
        <div className="space-y-3">
          {intro.map((s, k) => (
            <div key={k} className="flex items-start gap-2">
              <div className="flex-1">
                <p className="zh text-2xl leading-relaxed">{s.zh}</p>
                {showPy && <p className="text-sm text-slate-600 dark:text-slate-300">{s.pinyin}</p>}
                <p className="muted text-sm italic">{s.en}</p>
              </div>
              <Speak text={s.zh} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Shadowing({ intro, i, setI }: { intro: ReturnType<typeof buildSelfIntro>; i: number; setI: (n: number | null) => void }) {
  const s = intro[i];
  useEffect(() => {
    if (s) speak(s.zh);
  }, [s]);
  if (!s)
    return (
      <div>
        <p className="font-semibold">Done! Now say the whole intro once without looking. 💪</p>
        <button className="btn mt-2" onClick={() => setI(null)}>
          Back
        </button>
      </div>
    );
  return (
    <div>
      <p className="muted text-sm">
        Sentence {i + 1}/{intro.length}: listen, then say it aloud yourself.
      </p>
      <p className="zh my-3 text-3xl leading-relaxed">{s.zh}</p>
      <p>{s.pinyin}</p>
      <p className="muted italic">{s.en}</p>
      <div className="mt-3 flex gap-2">
        <button className="btn" onClick={() => speak(s.zh)}>
          🔁 Again
        </button>
        <button className="btn" onClick={() => speak(s.zh, { rate: 0.55 })}>
          🐢 Slow
        </button>
        <button className="btn btn-primary" onClick={() => setI(i + 1)}>
          Next →
        </button>
        <button className="btn" onClick={() => setI(null)}>
          Exit
        </button>
      </div>
    </div>
  );
}

type Rec = { start: () => void; stop: () => void; onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null; onend: (() => void) | null; lang: string; interimResults: boolean };

function QA({ profile }: { profile: Profile }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [srSupported, setSrSupported] = useState(false);
  const rec = useRef<Rec | null>(null);
  const q = ORAL_QUESTIONS[i];
  useEffect(() => {
    setSrSupported(typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window));
  }, []);
  useEffect(() => {
    setShown(false);
    setTranscript("");
    const t = setTimeout(() => speak(q), 200);
    return () => clearTimeout(t);
  }, [q]);
  const listen = () => {
    const W = window as unknown as { webkitSpeechRecognition?: new () => Rec; SpeechRecognition?: new () => Rec };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "zh-CN";
    r.interimResults = false;
    r.onresult = (e) => setTranscript(Array.from(e.results).map((x) => x[0].transcript).join(""));
    r.onend = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  };
  const m = modelAnswer(q, profile);
  return (
    <div className="card">
      <p className="muted text-sm">
        Question {i + 1}/{ORAL_QUESTIONS.length} — listen, answer aloud, then check the model answer.
      </p>
      <div className="my-3 flex items-center gap-2">
        <p className="zh text-3xl">{shown ? q : "🔊 …"}</p>
        <Speak text={q} />
        {!shown && (
          <button className="btn btn-sm" onClick={() => setShown(true)}>
            Show question
          </button>
        )}
      </div>
      {srSupported && (
        <div className="mb-3 flex items-center gap-2">
          <button className="btn" onClick={listening ? () => rec.current?.stop() : listen}>
            {listening ? "⏹ Stop" : "🎤 Record my answer"}
          </button>
          {transcript && (
            <span className="zh text-lg">
              You said: <b>{transcript}</b>
            </span>
          )}
        </div>
      )}
      <details className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800" onToggle={() => setShown(true)}>
        <summary className="cursor-pointer font-semibold">Model answer</summary>
        {m.answers.map((a, k) => (
          <div key={k} className="mt-2 flex items-start gap-2">
            <div className="flex-1">
              <p className="zh text-2xl">{a.zh}</p>
              <p className="text-sm">{a.pinyin}</p>
              <p className="muted text-sm italic">{a.en}</p>
            </div>
            <Speak text={a.zh} />
          </div>
        ))}
        {m.note && <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">{m.note}</p>}
      </details>
      <div className="mt-3 flex gap-2">
        <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>
          ← Prev
        </button>
        <button className="btn btn-primary" onClick={() => setI((i + 1) % ORAL_QUESTIONS.length)}>
          Next →
        </button>
      </div>
    </div>
  );
}
