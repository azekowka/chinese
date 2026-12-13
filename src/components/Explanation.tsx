"use client";
import type { Explain } from "@/lib/questions";
import { Speak } from "./Speak";
import { SourceButton } from "./SourceButton";

export function Explanation({ explain, correct, source, lesson }: { explain: Explain; correct: boolean | null; source?: string; lesson?: number | null }) {
  return (
    <div
      className={`mt-3 space-y-1 rounded-lg p-3 text-sm ${
        correct === null
          ? "bg-slate-50 shadow-[inset_0_0_0_1px_rgb(15_23_42/0.06)] dark:bg-slate-800/60"
          : correct
            ? "bg-green-50 shadow-[inset_0_0_0_1px_rgb(22_163_74/0.18)] dark:bg-green-950/50"
            : "bg-red-50 shadow-[inset_0_0_0_1px_rgb(220_38_38/0.18)] dark:bg-red-950/50"
      }`}
    >
      {correct !== null && <div className="text-base font-semibold">{correct ? "✅ Correct" : "❌ Not quite"}</div>}
      {explain.rule && (
        <p className="prose-w">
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
