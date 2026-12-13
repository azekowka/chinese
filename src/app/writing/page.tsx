"use client";
import { plural } from "@/lib/plural";
import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_WRITING, WRITING_CHARS, BONUS_CHARS } from "@/data/writingChars";
import { STROKE_RULES, BASIC_STROKES, STROKE_DEFINITION, STROKE_SEQUENCES, LIUSHU, LAYOUTS, ANATOMY_EXAMPLE } from "@/data/strokes";
import { HanziBox, PracticeCanvas, type HanziBoxHandle } from "@/components/HanziBox";
import { QuestionRunner } from "@/components/QuestionRunner";
import { Speak } from "@/components/Speak";
import { SourceButton } from "@/components/SourceButton";
import { liushuQuestions, writeQuestion } from "@/lib/questions";
import { recordPaper, recordRecall, useProgress, writingMastered } from "@/lib/store";
import { shuffle } from "@/lib/random";

type Mode = "learn" | "trace" | "recall" | "paper";

export default function WritingPage() {
  const p = useProgress();
  const [char, setChar] = useState(WRITING_CHARS[0].char);
  const [mode, setMode] = useState<Mode>("paper");
  const [test, setTest] = useState<null | "recall" | "paper">(null);
  const [theory, setTheory] = useState(false);
  const [testSeed, setTestSeed] = useState(0);
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("test");
    if (t === "paper" || t === "recall") setTest(t);
  }, []);
  const testQs = useMemo(
    () => (test ? shuffle(WRITING_CHARS.map((c) => c.char)).map((c) => writeQuestion(c, test)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [test, testSeed],
  );
  const c = ALL_WRITING.find((x) => x.char === char)!;
  const mastered = WRITING_CHARS.filter((x) => writingMastered(p.writing[x.char])).length;

  if (test)
    return (
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold">✍️ Write all 20 — {test === "paper" ? "paper mode" : "recall mode"}</h1>
          <button className="btn btn-sm" onClick={() => setTest(null)}>
            ← Back to the trainer
          </button>
        </div>
        <p className="muted mb-3 text-sm">Random order, meaning-only prompts. {test === "paper" ? "Write on real paper, reveal, then grade yourself honestly (stroke order counts!)." : "Draw each character without an outline. ≤ 1 mistake = correct."}</p>
        <QuestionRunner key={testSeed} questions={testQs} />
        <button className="btn mt-3" onClick={() => setTestSeed((s) => s + 1)}>
          🔁 New random order
        </button>
      </div>
    );

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h1 className="flex-1 text-2xl font-bold">✍️ Writing trainer</h1>
        <span className="chip">Mastered {mastered}/20</span>
        <button className="btn btn-primary" onClick={() => setTest("paper")}>
          📝 Write all 20 (paper)
        </button>
        <button className="btn" onClick={() => setTest("recall")}>
          ✍️ Write all 20 (on screen)
        </button>
        <button className="btn" onClick={() => setTheory((t) => !t)}>
          📐 Stroke rules
        </button>
      </div>

      {theory && <Theory />}

      <div className="mb-3 grid grid-cols-10 gap-1 sm:grid-cols-[repeat(20,minmax(0,1fr))]">
        {WRITING_CHARS.map((x) => (
          <CharButton key={x.char} ch={x.char} active={x.char === char} done={writingMastered(p.writing[x.char])} onClick={() => setChar(x.char)} />
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-1">
        <span className="muted mr-1 text-xs">Bonus:</span>
        {BONUS_CHARS.map((x) => (
          <CharButton key={x.char} ch={x.char} active={x.char === char} done={writingMastered(p.writing[x.char])} onClick={() => setChar(x.char)} small />
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-1">
        {(
          [
            ["paper", "📝 Paper (exam-like)"],
            ["learn", "📖 Learn"],
            ["trace", "✏️ Trace"],
            ["recall", "🧠 Recall"],
          ] as [Mode, string][]
        ).map(([m, label]) => (
          <button key={m} className={`btn ${mode === m ? "btn-on" : ""}`} onClick={() => setMode(m)}>
            {label}
          </button>
        ))}
      </div>

      <div className="card" key={`${char}-${mode}`}>
        {mode === "learn" && <Learn char={char} />}
        {mode === "trace" && <Trace char={char} />}
        {mode === "recall" && <Recall char={char} />}
        {mode === "paper" && <Paper char={char} />}
      </div>
      <p className="muted mt-2 text-xs">
        Mastered = Recall with 0–1 mistakes on 2 separate occasions (at least 10 minutes apart). {c.char}: {p.writing[c.char]?.recallPasses.length ?? 0} good recall(s), paper ✅{" "}
        {p.writing[c.char]?.paper.ok ?? 0} / ❌ {p.writing[c.char]?.paper.bad ?? 0}.
      </p>
    </div>
  );
}

function CharButton({ ch, active, done, onClick, small }: { ch: string; active: boolean; done: boolean; onClick: () => void; small?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`kai relative flex min-h-11 items-center justify-center rounded-md border ${small ? "w-11 text-xl" : "text-2xl"} ${
        active ? "border-red-600 bg-red-50 dark:bg-red-950" : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
      }`}
    >
      {ch}
      {done && <span className="absolute -right-1 -top-1 text-xs">✅</span>}
    </button>
  );
}

function Header({ char }: { char: string }) {
  const c = ALL_WRITING.find((x) => x.char === char)!;
  return (
    <div className="mb-3 flex flex-wrap items-center gap-3">
      <span className="kai text-6xl">{c.char}</span>
      <div className="flex-1">
        <p className="text-2xl font-semibold">{c.pinyin}</p>
        <p>{c.meaning}</p>
        {c.example && (
          <p className="zh mt-1 flex items-center gap-2 text-xl">
            e.g. {c.example} <Speak text={c.example} />
          </p>
        )}
      </div>
      <SourceButton zh={c.example || c.char} />
    </div>
  );
}

function Learn({ char }: { char: string }) {
  const c = ALL_WRITING.find((x) => x.char === char)!;
  const box = useRef<HanziBoxHandle>(null);
  const [count, setCount] = useState<number | null>(null);
  return (
    <div>
      <Header char={char} />
      <p className="mb-2 text-sm">
        Strokes: <b>{count ?? "…"}</b>
        {c.strokes !== null && count !== null && count !== c.strokes && <span className="ml-2 text-amber-700">⚠️ teacher&apos;s list says {c.strokes}</span>}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <HanziBox ref={box} char={char} mode="animate" size={260} onStrokeCount={setCount} />
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button className="btn btn-sm" onClick={() => box.current?.animate()}>
              ▶️ Play / replay
            </button>
            <button className="btn btn-sm" onClick={() => box.current?.step()}>
              ⏭️ One stroke
            </button>
            <button className="btn btn-sm" onClick={() => box.current?.resetStep()}>
              ↺ Reset steps
            </button>
          </div>
        </div>
        <div>
          <p className="muted mb-1 text-center text-sm">米字格 practice — draw with mouse or finger</p>
          <PracticeCanvas size={260} ghost={char} />
        </div>
      </div>
    </div>
  );
}

function Trace({ char }: { char: string }) {
  const [m, setM] = useState(0);
  const [done, setDone] = useState<number | null>(null);
  const box = useRef<HanziBoxHandle>(null);
  return (
    <div>
      <Header char={char} />
      <HanziBox ref={box} char={char} mode="trace" size={280} onMistake={setM} onComplete={(n) => setDone(n)} />
      <div className="mt-2 flex items-center justify-center gap-3">
        <span className="text-sm">Mistakes: {m}</span>
        {done !== null && <span className="font-semibold">Done ✅ ({plural(done, "mistake")})</span>}
        <button
          className="btn btn-sm"
          onClick={() => {
            setM(0);
            setDone(null);
            box.current?.restartQuiz();
          }}
        >
          Again
        </button>
      </div>
    </div>
  );
}

function Recall({ char }: { char: string }) {
  const c = ALL_WRITING.find((x) => x.char === char)!;
  const [m, setM] = useState(0);
  const [done, setDone] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  return (
    <div>
      <p className="mb-3 text-center text-3xl font-semibold">
        {c.meaning} — {c.pinyin}
      </p>
      <HanziBox
        key={round}
        char={char}
        mode="recall"
        size={280}
        onMistake={setM}
        onComplete={(n) => {
          setDone(n);
          recordRecall(char, n);
        }}
      />
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <span className="text-sm">Mistakes: {m} (a hint appears after 3 wrong strokes)</span>
        {done !== null && <span className="font-semibold">{done <= 1 ? "✅ Great — counts toward mastery" : `Done with ${done} mistakes — try again`}</span>}
        <button
          className="btn btn-sm"
          onClick={() => {
            setM(0);
            setDone(null);
            setRound((r) => r + 1);
          }}
        >
          Again
        </button>
      </div>
    </div>
  );
}

function Paper({ char }: { char: string }) {
  const c = ALL_WRITING.find((x) => x.char === char)!;
  const [shown, setShown] = useState(false);
  const [graded, setGraded] = useState<boolean | null>(null);
  return (
    <div className="text-center">
      <p className="muted text-sm">Write it on real paper (the exam is on paper), then reveal.</p>
      <p className="my-4 text-4xl font-semibold">
        {c.meaning} — {c.pinyin}
      </p>
      {!shown ? (
        <button className="btn btn-primary text-lg" onClick={() => setShown(true)}>
          Reveal
        </button>
      ) : (
        <div>
          <HanziBox char={char} mode="animate" size={240} />
          <p className="muted mt-1 text-sm">Check the stroke order in the animation too.</p>
          {graded === null ? (
            <div className="mt-3 flex justify-center gap-2">
              <button
                className="btn"
                onClick={() => {
                  recordPaper(char, true);
                  setGraded(true);
                }}
              >
                ✅ Correct
              </button>
              <button
                className="btn"
                onClick={() => {
                  recordPaper(char, false);
                  setGraded(false);
                }}
              >
                ❌ Wrong
              </button>
            </div>
          ) : (
            <p className="mt-3 font-semibold">{graded ? "✅ Nice!" : "❌ Practise it in Learn → Trace → Recall."}</p>
          )}
        </div>
      )}
    </div>
  );
}

function Theory() {
  const [quiz, setQuiz] = useState(false);
  const qs = useMemo(() => shuffle(liushuQuestions()), []);
  return (
    <div className="card mb-4 space-y-4">
      <div>
        <h2 className="mb-2 font-bold">Six stroke-order rules</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {STROKE_RULES.map((r) => (
            <div key={r.rule} className="rounded-lg border border-slate-200 p-2 text-center dark:border-slate-700">
              <HanziBox char={r.demo} mode="animate" size={96} />
              <p className="mt-1 text-sm font-semibold">{r.rule}</p>
              <p className="zh muted text-xs">{r.example}</p>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h2 className="mb-1 font-bold">Basic strokes</h2>
        <p className="muted mb-2 text-sm">{STROKE_DEFINITION}</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <tbody>
              {BASIC_STROKES.map((s) => (
                <tr key={s.name} className="border-t border-slate-200 dark:border-slate-700">
                  <td className="kai py-1 text-2xl">{s.stroke}</td>
                  <td className="zh">{s.name}</td>
                  <td>{s.pinyin}</td>
                  <td>{s.how}</td>
                  <td className="zh">{s.examples.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="zh mt-2 text-sm">
          {STROKE_SEQUENCES.map((s) => (
            <li key={s.char}>{s.text}</li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="mb-1 font-bold">六书 (six categories) &amp; layouts</h2>
        <ul className="text-sm">
          {LIUSHU.map((l) => (
            <li key={l.category}>
              <span className="zh font-semibold">{l.category}</span> {l.pinyin} — {l.meaning}: <span className="zh">{l.examplesText}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-2 text-sm">
          {LAYOUTS.map((l) => (
            <li key={l.layout}>
              {l.layout}: <span className="zh">{l.examples}</span>
            </li>
          ))}
        </ul>
        <p className="zh mt-2 text-sm">{ANATOMY_EXAMPLE}</p>
        <button className="btn mt-2" onClick={() => setQuiz((q) => !q)}>
          {quiz ? "Hide" : "Start"} 六书 quiz
        </button>
        {quiz && (
          <div className="mt-3">
            <QuestionRunner questions={qs} />
          </div>
        )}
      </div>
    </div>
  );
}
