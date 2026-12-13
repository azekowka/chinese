"use client";
import { useMemo, useState } from "react";
import { TRAPS } from "@/data/traps";
import { MASTER_ORDER } from "@/data/patterns";
import { WRITING_CHARS } from "@/data/writingChars";
import { YI_RULES, BU_RULES, TONE_MARK_RULE } from "@/data/pinyin";
import { PATTERNS } from "@/data/patterns";
import { QuestionRunner } from "@/components/QuestionRunner";
import { trapQuestions } from "@/lib/questions";
import { shuffle } from "@/lib/random";

export default function TrapsPage() {
  const [quiz, setQuiz] = useState(false);
  const qs = useMemo(() => shuffle(trapQuestions()), []);
  const clock = PATTERNS.find((p) => p.pattern === "Clock time")!;
  return (
    <div>
      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <h1 className="min-w-[14rem] flex-1 text-2xl font-bold">📋 Cheat sheet / Traps</h1>
        <button className="btn" onClick={() => setQuiz((q) => !q)}>
          {quiz ? "Hide" : "🎯 Traps quiz"}
        </button>
        <button className="btn btn-primary" onClick={() => window.print()}>
          🖨️ Print
        </button>
      </div>
      {quiz && (
        <div className="no-print mb-4">
          <QuestionRunner questions={qs} />
        </div>
      )}
      <div className="space-y-3">
        <section className="card">
          <h2 className="mb-2 font-bold">⚠️ Traps</h2>
          <ol className="list-decimal space-y-1 pl-5">
            {TRAPS.map((t) => (
              <li key={t.id}>
                <span className="font-medium">{t.rule}</span> <span className="zh muted">— {t.examplesText}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="card">
          <h2 className="mb-1 font-bold">Word order</h2>
          <p>
            {MASTER_ORDER.formula} — <span className="zh text-lg">{MASTER_ORDER.example}</span>
          </p>
        </section>
        <section className="card">
          <h2 className="mb-1 font-bold">Time formats</h2>
          <p className="zh text-lg">{clock.example}</p>
          <p className="text-sm">{clock.pinyin}</p>
          <p className="muted text-sm">
            {clock.english} — {clock.rule}
          </p>
          <p className="mt-1 text-sm">
            Order: part of day + clock time (<span className="zh">晚上七点半</span>); dates big → small (<span className="zh">二〇二六年十二月十四日</span>, 号 in speech, 日 in writing).
          </p>
        </section>
        <section className="card">
          <h2 className="mb-1 font-bold">一 / 不 and tone marks</h2>
          <ul className="list-disc pl-5 text-sm">
            {[...YI_RULES.map((r) => `一: ${r}`), ...BU_RULES.map((r) => `不: ${r}`)].map((r) => (
              <li key={r} className="zh">
                {r}
              </li>
            ))}
            <li className="zh">{TONE_MARK_RULE}</li>
          </ul>
        </section>
        <section className="card">
          <h2 className="mb-2 font-bold">The 20 must-write characters</h2>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {WRITING_CHARS.map((c) => (
              <div key={c.char} className="rounded border border-slate-200 p-1 text-center dark:border-slate-700">
                <div className="kai text-3xl">{c.char}</div>
                <div className="text-xs">{c.pinyin}</div>
                <div className="muted text-xs">{c.strokes} strokes</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
