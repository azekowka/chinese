"use client";
import type { Explain } from "@/lib/questions";
import { Speak } from "./Speak";
import { SourceButton } from "./SourceButton";

export function Explanation({ explain, correct, source, lesson }: { explain: Explain; correct: boolean | null; source?: string; lesson?: number | null }) {
  return (
    <div
      className={`mt-3 rounded-lg border p-3 text-sm ${
        correct === null
          ? "border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
          : correct
            ? "border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-950"
            : "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950"
      }`}
    >
      {correct !== null && <div className="mb-1 text-base font-semibold">{correct ? "✅ Correct" : "❌ Not quite"}</div>}
      {explain.rule && (
        <p className="mb-1">
          <span className="font-semibold">Why: </span>
          {explain.rule}
        </p>
      )}
      {explain.zh && (
        <div className="flex flex-wrap items-start gap-2">
          <p className="zh flex-1 whitespace-pre-line text-xl">{explain.zh}</p>
          {!explain.zh.includes("\n") && <Speak text={explain.zh.replace(/^.*— /, "")} />}
        </div>
      )}
      {explain.pinyin && <p className="whitespace-pre-line text-slate-700 dark:text-slate-300">{explain.pinyin}</p>}
      {explain.en && <p className="muted whitespace-pre-line italic">{explain.en}</p>}
      {source && (
        <div className="mt-2">
          <SourceButton zh={source} lesson={lesson} />
        </div>
      )}
    </div>
  );
}
