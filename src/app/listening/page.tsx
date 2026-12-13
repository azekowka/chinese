"use client";
import { useEffect, useMemo, useState } from "react";
import { ALL_LISTENING_FIXED, GEN_KINDS, generated, minimalPairQuestion, passesLessonFilter, type GenKind, type Question } from "@/lib/questions";
import { useProgress } from "@/lib/store";
import { pick, shuffle } from "@/lib/random";
import { QuestionRunner } from "@/components/QuestionRunner";
import { loadIndex, teacherAudio } from "@/lib/courseware/client";

type Tab = "fixed" | "gen" | "pairs";

export default function ListeningPage() {
  const p = useProgress();
  const [tab, setTab] = useState<Tab>("fixed");
  const [exam, setExam] = useState(false);
  const [kinds, setKinds] = useState<GenKind[]>(GEN_KINDS.map((g) => g.kind));
  const [seed, setSeed] = useState(0);
  const [fixed, setFixed] = useState<Question[] | null>(null);
  const filter = p.settings.lessons;

  useEffect(() => {
    let alive = true;
    const qs = shuffle(ALL_LISTENING_FIXED()).filter((q) => passesLessonFilter(q.lesson, filter));
    loadIndex().then((idx) => {
      if (!alive) return;
      setFixed(
        qs.map((q) => {
          if (q.kind !== "mcq" || !q.audio?.text) return q;
          const url = teacherAudio(idx, q.audio.text);
          return url ? { ...q, audio: { ...q.audio, url } } : q;
        }),
      );
    });
    return () => {
      alive = false;
    };
  }, [filter, seed]);

  const genFirst = useMemo(() => (kinds.length ? Array.from({ length: 5 }, () => generated(pick(kinds))) : []), [kinds, seed]);
  const pairsFirst = useMemo(() => Array.from({ length: 5 }, () => minimalPairQuestion()), [seed]);

  return (
    <div>
      <h1 className="page">🎧 Listening trainer</h1>
      <div className="card mb-3 border-sky-300 bg-sky-50 text-sm dark:border-sky-900 dark:bg-sky-950">
        💡 First listen = gist, second = details. Write numbers as digits.
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-1">
        {(
          [
            ["fixed", "Sentences & dialogues"],
            ["gen", "Numbers, times, dates (∞)"],
            ["pairs", "Minimal pairs (∞)"],
          ] as [Tab, string][]
        ).map(([t, label]) => (
          <button key={t} className={`btn ${tab === t ? "btn-primary" : ""}`} onClick={() => setTab(t)}>
            {label}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-1 text-sm">
          <input type="checkbox" className="h-5 w-5" checked={exam} onChange={(e) => setExam(e.target.checked)} /> Exam mode (max 2 plays)
        </label>
      </div>
      {tab === "gen" && (
        <div className="mb-3 flex flex-wrap gap-1">
          {GEN_KINDS.map((g) => (
            <button
              key={g.kind}
              className={`btn btn-sm ${kinds.includes(g.kind) ? "btn-primary" : ""}`}
              onClick={() => setKinds((k) => (k.includes(g.kind) ? k.filter((x) => x !== g.kind) : [...k, g.kind]))}
            >
              {g.label}
            </button>
          ))}
        </div>
      )}
      <div className="mb-2 text-right">
        <button className="btn btn-sm" onClick={() => setSeed((s) => s + 1)}>
          🔀 Restart
        </button>
      </div>
      {tab === "fixed" &&
        (fixed ? <QuestionRunner key={`f-${seed}-${exam}`} questions={fixed} mode={exam ? "exam" : "practice"} /> : <p className="muted">Loading…</p>)}
      {tab === "gen" && (
        <QuestionRunner
          key={`g-${seed}-${exam}-${kinds.join()}`}
          questions={genFirst}
          mode={exam ? "exam" : "practice"}
          onNeedMore={() => Array.from({ length: 5 }, () => generated(pick(kinds.length ? kinds : ["number"])))}
        />
      )}
      {tab === "pairs" && (
        <QuestionRunner
          key={`p-${seed}-${exam}`}
          questions={pairsFirst}
          mode={exam ? "exam" : "practice"}
          onNeedMore={() => Array.from({ length: 5 }, () => minimalPairQuestion())}
        />
      )}
    </div>
  );
}
