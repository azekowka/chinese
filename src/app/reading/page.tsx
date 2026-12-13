"use client";
import { useMemo, useState } from "react";
import { PASSAGES, QUESTION_WORD_TIPS } from "@/data/reading";
import { passageQuestions, signQuestions } from "@/lib/questions";
import { useProgress } from "@/lib/store";
import { shuffle } from "@/lib/random";
import { QuestionRunner } from "@/components/QuestionRunner";
import { ReadingText } from "@/components/ReadingText";
import { SourceButton } from "@/components/SourceButton";

export default function ReadingPage() {
  const p = useProgress();
  const filter = p.settings.lessons;
  const passages = PASSAGES.filter((x) => !filter.length || x.lessons.some((l) => filter.includes(String(l))));
  const [sel, setSel] = useState<string>("P1");
  const [signs, setSigns] = useState(false);
  const [seed, setSeed] = useState(0);
  const passage = PASSAGES.find((x) => x.id === sel)!;
  const qs = useMemo(() => passageQuestions().filter((q) => q.kind === "mcq" && q.passage === sel).map((q) => ({ ...q, passage: undefined })), [sel, seed]);
  const signQs = useMemo(() => shuffle(signQuestions()), [seed]);
  return (
    <div>
      <h1 className="page">📖 Reading</h1>
      <div className="card mb-3 text-sm">
        <p className="font-semibold">🔍 Find the question word first — it tells you what to look for:</p>
        <ul className="mt-1 grid gap-x-4 sm:grid-cols-2">
          {QUESTION_WORD_TIPS.map((t) => (
            <li key={t.word}>
              <span className="zh text-lg font-bold">{t.word}</span> → {t.look}
            </li>
          ))}
        </ul>
      </div>
      <div className="mb-3 flex flex-wrap gap-1">
        {passages.map((x) => (
          <button
            key={x.id}
            className={`btn ${!signs && sel === x.id ? "btn-primary" : ""}`}
            onClick={() => {
              setSigns(false);
              setSel(x.id);
            }}
          >
            <span className="zh">{x.title}</span>
          </button>
        ))}
        <button className={`btn ${signs ? "btn-primary" : ""}`} onClick={() => setSigns(true)}>
          🪧 Signs &amp; labels
        </button>
      </div>
      {signs ? (
        <QuestionRunner key={`s-${seed}`} questions={signQs} />
      ) : (
        <>
          <div className="card mb-3">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="zh font-bold">{passage.title}</h2>
              <SourceButton zh={passage.text.slice(0, 10)} lesson={passage.lessons[0]} />
            </div>
            <ReadingText text={passage.text} />
            <p className="muted mt-2 text-xs">Tap a word for pinyin + meaning. Pinyin per sentence: “pīn”. Pinyin is assembled from the course vocabulary.</p>
          </div>
          <QuestionRunner key={`${sel}-${seed}`} questions={qs} />
        </>
      )}
      <button className="btn btn-sm mt-3" onClick={() => setSeed((s) => s + 1)}>
        🔀 Restart
      </button>
    </div>
  );
}
