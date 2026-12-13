"use client";
import { useEffect, useMemo, useState } from "react";
import {
  ALL_LISTENING_FIXED,
  GEN_KINDS,
  generated,
  passageQuestions,
  placementQuestions,
  yibuQuestions,
  sandhiQuestions,
  typePinyinPool,
  spellingQuestions,
  ALL_FILL,
  ALL_FIX,
  ALL_BUILD,
  writeQuestion,
  MUST_WRITE,
  type Question,
} from "@/lib/questions";
import { PASSAGES } from "@/data/reading";
import { pick, sample, shuffle } from "@/lib/random";
import { update, useProgress } from "@/lib/store";
import { QuestionRunner, Summary, type Result } from "@/components/QuestionRunner";
import { buildSelfIntro, EMPTY_PROFILE, SELF_CHECKLIST } from "@/lib/selfIntro";
import Link from "next/link";

interface Section {
  key: string;
  name: string;
  questions: Question[];
}

function buildExam(charMode: "recall" | "paper"): Section[] {
  const passages = sample(PASSAGES, 2).map((p) => p.id);
  return [
    {
      key: "A",
      name: "A. Listening",
      questions: [...sample(ALL_LISTENING_FIXED(), 10), ...Array.from({ length: 4 }, () => generated(pick(GEN_KINDS).kind))],
    },
    { key: "B", name: "B. Reading", questions: passageQuestions().filter((q) => q.kind === "mcq" && passages.includes(q.passage!)) },
    { key: "C", name: "C. Characters", questions: sample(MUST_WRITE, 8).map((c) => writeQuestion(c, charMode)) },
    {
      key: "D",
      name: "D. Pinyin",
      questions: shuffle([
        ...sample(placementQuestions(), 1),
        ...sample(yibuQuestions(), 2),
        ...sample(sandhiQuestions(), 1),
        ...sample(typePinyinPool(), 1),
        ...sample(spellingQuestions(), 1),
      ]),
    },
    { key: "E", name: "E. Grammar", questions: [...sample(ALL_FILL(), 6), ...sample(ALL_FIX(), 4), ...sample(ALL_BUILD(), 4)] },
  ];
}

export default function MockPage() {
  const p = useProgress();
  const [minutes, setMinutes] = useState(60);
  const [charMode, setCharMode] = useState<"recall" | "paper">("paper");
  const [exam, setExam] = useState<Section[] | null>(null);
  const [sec, setSec] = useState(0);
  const [results, setResults] = useState<Record<string, Result[]>>({});
  const [writing, setWriting] = useState<{ right: number; total: number } | null>(null);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState(false);
  const [retry, setRetry] = useState<Question[] | null>(null);

  useEffect(() => {
    if (!endAt || finished) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [endAt, finished]);
  useEffect(() => {
    if (endAt && now >= endAt && !finished) setFinished(true);
  }, [now, endAt, finished]);

  const sectionScores = useMemo(() => {
    if (!exam) return [];
    const s = exam.map((x) => ({ name: x.name, right: (results[x.key] ?? []).filter((r) => r.correct).length, total: x.questions.length }));
    s.push({ name: "F. Writing (self-intro)", right: writing?.right ?? 0, total: SELF_CHECKLIST.length });
    return s;
  }, [exam, results, writing]);

  useEffect(() => {
    if (!finished || !exam) return;
    const right = sectionScores.reduce((n, s) => n + s.right, 0);
    const total = sectionScores.reduce((n, s) => n + s.total, 0);
    update((pp) => {
      pp.mocks.push({ at: Date.now(), percent: Math.round((right / total) * 100), sections: sectionScores });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  if (!exam)
    return (
      <div className="card mx-auto max-w-xl">
        <h1 className="page">📝 Full mock exam</h1>
        <ol className="mb-3 list-inside list-decimal text-sm">
          <li>A. Listening — 10 items + 4 numbers/times (max 2 plays each)</li>
          <li>B. Reading — 2 passages</li>
          <li>C. Characters — 8 of the 20</li>
          <li>D. Pinyin — 6 items</li>
          <li>E. Grammar — 6 fill-in + 4 fix-the-error + 4 sentence builders</li>
          <li>F. Writing — your self-intro on paper, self-checked</li>
        </ol>
        <label className="mb-2 block text-sm">
          Time limit (minutes):{" "}
          <input type="number" min={10} max={180} value={minutes} onChange={(e) => setMinutes(Number(e.target.value) || 60)} className="w-20 rounded border border-slate-300 px-2 dark:border-slate-600 dark:bg-slate-900" />
        </label>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          Characters section:
          <button className={`btn btn-sm ${charMode === "paper" ? "btn-primary" : ""}`} onClick={() => setCharMode("paper")}>
            Paper + self-grade
          </button>
          <button className={`btn btn-sm ${charMode === "recall" ? "btn-primary" : ""}`} onClick={() => setCharMode("recall")}>
            Draw on screen (Recall)
          </button>
        </div>
        <p className="muted mb-3 text-sm">No feedback until the end. Have paper and a pen ready. Last score: {p.mocks.length ? `${p.mocks[p.mocks.length - 1].percent}%` : "—"}</p>
        <button
          className="btn btn-primary"
          onClick={() => {
            setExam(buildExam(charMode));
            setEndAt(Date.now() + minutes * 60000);
            setNow(Date.now());
          }}
        >
          Start the mock exam
        </button>
      </div>
    );

  if (retry)
    return (
      <div>
        <button className="btn btn-sm mb-2" onClick={() => setRetry(null)}>
          ← Back to results
        </button>
        <QuestionRunner questions={retry} />
      </div>
    );

  if (finished) {
    const right = sectionScores.reduce((n, s) => n + s.right, 0);
    const total = sectionScores.reduce((n, s) => n + s.total, 0);
    // unanswered items (time ran out / finished early) count as wrong and are listed too
    const all = exam.flatMap((s) => {
      const done = results[s.key] ?? [];
      const seen = new Set(done.map((r) => r.q));
      return [...done, ...s.questions.filter((q) => !seen.has(q)).map((q) => ({ q, given: "", correct: false }))];
    });
    const wrong = all.filter((r) => !r.correct);
    return (
      <div className="space-y-3">
        <div className="card">
          <h1 className="text-2xl font-bold">Mock result: {Math.round((right / total) * 100)}%</h1>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {sectionScores.map((s) => (
                <tr key={s.name} className="border-t border-slate-200 dark:border-slate-700">
                  <td className="py-1">{s.name}</td>
                  <td className="text-right">
                    {s.right}/{s.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-3 flex flex-wrap gap-2">
            {wrong.length > 0 && (
              <button className="btn btn-primary" onClick={() => setRetry(wrong.map((r) => r.q))}>
                Retry wrong items ({wrong.length})
              </button>
            )}
            <Link className="btn" href="/mistakes">
              ❌ Mistakes deck
            </Link>
            <button
              className="btn"
              onClick={() => {
                setExam(null);
                setSec(0);
                setResults({});
                setWriting(null);
                setFinished(false);
              }}
            >
              New mock
            </button>
          </div>
        </div>
        <Summary results={all} onRetry={(w) => setRetry(w.map((r) => r.q))} />
      </div>
    );
  }

  const left = Math.max(0, (endAt ?? 0) - now);
  const section = exam[sec];
  return (
    <div>
      <div className="sticky top-14 z-10 mb-3 flex items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-white">
        <span className="font-semibold">{section ? section.name : "F. Writing (self-intro)"}</span>
        <span className="font-mono tabular-nums">
          ⏱ {Math.floor(left / 60000)}:{String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}
        </span>
        <button className="btn btn-sm text-slate-900" onClick={() => setFinished(true)}>
          Finish now
        </button>
      </div>
      {section ? (
        <QuestionRunner
          key={section.key}
          questions={section.questions}
          mode="exam"
          feedback="end"
          hideSummary
          onFinish={(r) => {
            setResults((x) => ({ ...x, [section.key]: r }));
            setSec(sec + 1);
          }}
        />
      ) : (
        <WritingSection
          onDone={(right) => {
            setWriting({ right, total: SELF_CHECKLIST.length });
            setFinished(true);
          }}
        />
      )}
    </div>
  );
}

function WritingSection({ onDone }: { onDone: (right: number) => void }) {
  const p = useProgress();
  const [shown, setShown] = useState(false);
  const [checked, setChecked] = useState<boolean[]>(SELF_CHECKLIST.map(() => false));
  const intro = buildSelfIntro({ ...EMPTY_PROFILE, ...(p.profile ?? {}) });
  return (
    <div className="card">
      <p className="text-lg font-semibold">Write a short self-introduction on paper (surname, name, nationality, family, jobs, birthday, age, hobbies, drink).</p>
      {!shown ? (
        <button className="btn btn-primary mt-3" onClick={() => setShown(true)}>
          I&apos;m done — show the model
        </button>
      ) : (
        <div className="mt-3">
          <p className="muted text-sm">Model (from your 🗣️ Oral profile{p.profile ? "" : " — fill it in on the Oral page for a personal model"}):</p>
          <p className="zh my-2 text-xl leading-relaxed">{intro.map((s) => s.zh).join("")}</p>
          <p className="mb-2 font-semibold">Self-check — tick what your paper version did right:</p>
          {SELF_CHECKLIST.map((c, k) => (
            <label key={c} className="flex min-h-11 items-center gap-2">
              <input type="checkbox" className="h-5 w-5" checked={checked[k]} onChange={(e) => setChecked(checked.map((x, j) => (j === k ? e.target.checked : x)))} />
              <span className="zh">{c}</span>
            </label>
          ))}
          <button className="btn btn-primary mt-3" onClick={() => onDone(checked.filter(Boolean).length)}>
            Finish the exam
          </button>
        </div>
      )}
    </div>
  );
}
