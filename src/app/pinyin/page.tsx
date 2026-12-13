"use client";
import { useMemo, useState } from "react";
import {
  placementQuestions,
  yibuQuestions,
  sandhiQuestions,
  typePinyinPool,
  toneIdQuestions,
  spellingQuestions,
  passesLessonFilter,
  type Question,
} from "@/lib/questions";
import { shuffle } from "@/lib/random";
import { useProgress } from "@/lib/store";
import { QuestionRunner } from "@/components/QuestionRunner";
import { Speak } from "@/components/Speak";
import {
  TONES,
  INITIALS,
  ASPIRATED_PAIRS,
  FINALS,
  FINALS_NOTE,
  NO_INITIAL_SPELLING,
  SHORTENED_FINALS,
  U_UMLAUT_RULES,
  TONE_MARK_RULE,
  SANDHI_NOTES,
  YI_RULES,
  BU_RULES,
  NEUTRAL_WORDS,
  NEUTRAL_PARTICLES,
  NEUTRAL_PITCH_NOTE,
  ERHUA_NOTE,
  APOSTROPHE_NOTE,
  MINIMAL_PAIRS_PINYIN,
} from "@/data/pinyin";

type Tab = "rules" | "place" | "yibu" | "sandhi" | "type" | "tone" | "spell";

export default function PinyinPage() {
  const p = useProgress();
  const [tab, setTab] = useState<Tab>("place");
  const [seed, setSeed] = useState(0);
  const filter = p.settings.lessons;
  const qs: Question[] = useMemo(() => {
    switch (tab) {
      case "place":
        return shuffle(placementQuestions());
      case "yibu":
        return shuffle(yibuQuestions());
      case "sandhi":
        return shuffle(sandhiQuestions());
      case "type":
        return shuffle(typePinyinPool().filter((q) => passesLessonFilter(q.lesson, filter))).slice(0, 25);
      case "tone":
        return shuffle(toneIdQuestions()).slice(0, 25);
      case "spell":
        return shuffle(spellingQuestions());
      default:
        return [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, seed, filter]);
  return (
    <div>
      <h1 className="page">🔤 Pinyin trainer</h1>
      <div className="mb-3 flex flex-wrap gap-1">
        {(
          [
            ["place", "Tone-mark placement"],
            ["yibu", "一 / 不"],
            ["sandhi", "3 + 3 sandhi"],
            ["type", "Type the pinyin"],
            ["tone", "Tone by ear"],
            ["spell", "Spelling rules"],
            ["rules", "📘 Rules"],
          ] as [Tab, string][]
        ).map(([t, label]) => (
          <button key={t} className={`btn ${tab === t ? "btn-primary" : ""}`} onClick={() => setTab(t)}>
            {label}
          </button>
        ))}
        {tab !== "rules" && (
          <button className="btn ml-auto" onClick={() => setSeed((s) => s + 1)}>
            🔀 Restart
          </button>
        )}
      </div>
      {tab === "rules" ? <Rules /> : <QuestionRunner key={`${tab}-${seed}`} questions={qs} />}
      {tab === "type" && <p className="muted mt-2 text-sm">Type tone numbers: ni3 hao3 → nǐ hǎo. Neutral = 5 or no number. ü = v or u: (nv3 → nǚ). Spaces and capitals are ignored.</p>}
    </div>
  );
}

function Rules() {
  return (
    <div className="space-y-3 text-sm">
      <section className="card">
        <h2 className="mb-2 font-bold">Tones</h2>
        <ul className="space-y-1">
          {TONES.map((t) => (
            <li key={t.tone} className="flex flex-wrap items-center gap-2">
              <b>{t.tone ? `Tone ${t.tone}` : "Neutral"}</b> {t.name}:
              {t.examples.map(([zh, py]) => (
                <span key={zh} className="zh inline-flex items-center gap-1">
                  {zh} {py} <Speak text={zh} />
                </span>
              ))}
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2 className="mb-2 font-bold">Initials</h2>
        <ul>
          {INITIALS.map((i) => (
            <li key={i.place}>
              <b>{i.letters}</b> — {i.place}
            </li>
          ))}
        </ul>
        <p className="mt-1">Aspirated pairs (the second has a stronger puff of air): {ASPIRATED_PAIRS}</p>
      </section>
      <section className="card">
        <h2 className="mb-2 font-bold">Finals &amp; spelling</h2>
        <ul>
          {FINALS.map((f) => (
            <li key={f.group}>
              {f.group}: <b>{f.finals}</b>
            </li>
          ))}
        </ul>
        <p className="zh">{FINALS_NOTE}</p>
        <p className="mt-2">Spelling with no initial: {NO_INITIAL_SPELLING.map(([a, b]) => `${a}→${b}`).join(", ")}</p>
        <p>
          Shortened finals: {SHORTENED_FINALS.map((s) => `${s.full}→${s.short} (${s.char} ${s.pinyin})`).join(", ")}
        </p>
        {U_UMLAUT_RULES.map((r) => (
          <p key={r} className="zh">
            {r}
          </p>
        ))}
        <p className="zh mt-2">{TONE_MARK_RULE}</p>
      </section>
      <section className="card">
        <h2 className="mb-2 font-bold">Tone changes</h2>
        {SANDHI_NOTES.map((n) => (
          <p key={n} className="zh">
            {n}
          </p>
        ))}
        <p className="zh mt-1">一: {YI_RULES.join(" · ")}</p>
        <p className="zh">不: {BU_RULES.join(" · ")}</p>
      </section>
      <section className="card">
        <h2 className="mb-2 font-bold">Neutral tone, 儿化, apostrophes</h2>
        <p className="zh">{NEUTRAL_WORDS.map((n) => `${n.word} ${n.pinyin}`).join(", ")}; particles {NEUTRAL_PARTICLES}.</p>
        <p>{NEUTRAL_PITCH_NOTE}</p>
        <p className="zh mt-1">{ERHUA_NOTE}</p>
        <p className="zh mt-1">{APOSTROPHE_NOTE}</p>
        <p className="mt-1">Minimal pairs to listen for: {MINIMAL_PAIRS_PINYIN}</p>
      </section>
    </div>
  );
}
