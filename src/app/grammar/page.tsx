"use client";
import { useMemo, useState } from "react";
import { ALL_BUILD, ALL_FILL, ALL_FIX, passesLessonFilter, type Question } from "@/lib/questions";
import { useProgress } from "@/lib/store";
import { shuffle } from "@/lib/random";
import { QuestionRunner } from "@/components/QuestionRunner";
import { PATTERNS, MASTER_ORDER } from "@/data/patterns";
import { Speak } from "@/components/Speak";
import { SourceButton } from "@/components/SourceButton";

type Tab = "fill" | "fix" | "build" | "mixed" | "patterns";

export default function GrammarPage() {
  const p = useProgress();
  const [tab, setTab] = useState<Tab>("build");
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [seed, setSeed] = useState(0);
  const filter = p.settings.lessons;
  const mistakeIds = useMemo(() => new Set(Object.keys(p.mistakes)), [p.mistakes]);
  const questions = useMemo(() => {
    let qs: Question[] =
      tab === "fill" ? ALL_FILL() : tab === "fix" ? ALL_FIX() : tab === "build" ? ALL_BUILD() : tab === "mixed" ? [...ALL_FILL(), ...ALL_FIX(), ...ALL_BUILD()] : [];
    qs = qs.filter((q) => passesLessonFilter(q.lesson, filter));
    if (onlyMistakes) qs = qs.filter((q) => mistakeIds.has(q.id));
    return shuffle(qs);
    // mistakeIds intentionally read once per start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, filter, onlyMistakes, seed]);
  return (
    <div>
      <h1 className="page">🧩 Grammar drills</h1>
      <div className="mb-3 flex flex-wrap gap-1">
        {(
          [
            ["build", "Sentence builder"],
            ["fill", "Fill in the blank"],
            ["fix", "Fix the error"],
            ["mixed", "Mixed"],
            ["patterns", "📘 Patterns reference"],
          ] as [Tab, string][]
        ).map(([t, label]) => (
          <button key={t} className={`btn ${tab === t ? "btn-primary" : ""}`} onClick={() => setTab(t)}>
            {label}
          </button>
        ))}
      </div>
      {tab === "patterns" ? (
        <Patterns filter={filter} />
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={onlyMistakes} onChange={(e) => setOnlyMistakes(e.target.checked)} className="h-5 w-5" /> Only my mistakes
            </label>
            <span className="muted">Lesson filter: {filter.length ? filter.map((l) => `L${l}`).join(", ") : "all"} (top bar)</span>
            <button className="btn btn-sm" onClick={() => setSeed((s) => s + 1)}>
              🔀 Restart / reshuffle
            </button>
          </div>
          <QuestionRunner key={`${tab}-${seed}-${onlyMistakes}-${filter.join()}`} questions={questions} />
        </>
      )}
    </div>
  );
}

function Patterns({ filter }: { filter: string[] }) {
  const lessons = [1, 2, 3, 4, 5].filter((l) => !filter.length || filter.includes(String(l)));
  return (
    <div className="space-y-4">
      <div className="card border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950">
        <p className="font-bold">Master word order: {MASTER_ORDER.formula}</p>
        <p className="zh mt-1 flex items-center gap-2 text-2xl">
          {MASTER_ORDER.example} <Speak text={MASTER_ORDER.example.replace(/\s/g, "")} />
        </p>
      </div>
      {lessons.map((l) => (
        <section key={l} className="card">
          <h2 className="mb-2 text-lg font-bold">Lesson {l}</h2>
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {PATTERNS.filter((p) => p.lesson === l).map((p) => (
              <li key={p.id} className="py-3">
                <p className="zh font-semibold text-red-800 dark:text-red-300">{p.pattern}</p>
                {p.example.split(" / ").map((ex, k) => (
                  <div key={k} className="flex flex-wrap items-center gap-2">
                    <span className="zh text-2xl">{ex}</span>
                    <Speak text={ex.replace(/—/g, "，")} />
                  </div>
                ))}
                <p className="text-slate-700 dark:text-slate-300">{p.pinyin}</p>
                <p className="muted italic">{p.english}</p>
                <p className="mt-1 text-sm">📌 {p.rule}</p>
                <div className="mt-1">
                  <SourceButton zh={p.example.split(/[/—]/)[0]} lesson={p.lesson} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
