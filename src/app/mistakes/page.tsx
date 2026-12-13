"use client";
import { plural } from "@/lib/plural";
import { useMemo, useState } from "react";
import { clearMistake, useProgress } from "@/lib/store";
import { QuestionRunner, describe } from "@/components/QuestionRunner";
import { shuffle } from "@/lib/random";

export default function MistakesPage() {
  const p = useProgress();
  const [running, setRunning] = useState(false);
  const [module, setModule] = useState<string>("all");
  const list = Object.values(p.mistakes).sort((a, b) => b.lastAt - a.lastAt);
  const modules = [...new Set(list.map((m) => m.module))];
  const chosen = list.filter((m) => module === "all" || m.module === module);
  const qs = useMemo(() => shuffle(chosen.map((m) => m.question)), [running, module]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <h1 className="page">❌ Mistakes deck</h1>
      <p className="muted mb-3 text-sm">Everything you answered wrong anywhere lands here. Answer it right once and it leaves the deck.</p>
      {list.length === 0 ? (
        <div className="card">No mistakes yet. 🎉 Go practise something!</div>
      ) : running ? (
        <>
          <button className="btn btn-sm mb-2" onClick={() => setRunning(false)}>
            ← List
          </button>
          <QuestionRunner questions={qs} mistakesDeck />
        </>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-1">
            {["all", ...modules].map((m) => (
              <button key={m} className={`btn btn-sm ${module === m ? "btn-on" : ""}`} onClick={() => setModule(m)}>
                {m} ({m === "all" ? list.length : list.filter((x) => x.module === m).length})
              </button>
            ))}
          </div>
          <button className="btn btn-primary mb-3" onClick={() => setRunning(true)}>
            ▶️ Drill {chosen.length === 1 ? "this miss" : `these ${chosen.length} misses`}
          </button>
          <ul className="card divide-y divide-slate-200 dark:divide-slate-700">
            {chosen.map((m) => (
              <li key={m.key} className="flex items-center gap-2 py-2 text-sm">
                <span className="chip">{m.module}</span>
                <span className="zh flex-1">{describe(m.question)}</span>
                <span className="muted">×{m.count}</span>
                <button className="btn btn-sm" onClick={() => clearMistake(m.key)} aria-label="Remove">
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
