"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCourseware, slideHref } from "@/lib/courseware/client";
import { coverage, guessFromLine } from "@/lib/coverage";
import { corpusText } from "@/data/corpus";
import { update, useProgress } from "@/lib/store";

export default function CoveragePage() {
  const { index, loading } = useCourseware();
  const p = useProgress();
  const [onlyGaps, setOnlyGaps] = useState(true);
  const rows = useMemo(() => (index ? coverage(index, corpusText()) : []), [index]);
  const added = new Set(p.customCards.map((c) => c.word));
  if (loading) return <p className="muted">Loading…</p>;
  if (!index)
    return (
      <div>
        <h1 className="page">✅ Coverage report</h1>
        <p>Courseware not indexed yet. Copy your files into <code>courseware/</code> and run <code>npm run ingest</code>.</p>
      </div>
    );
  const lessons = [...new Set(rows.map((r) => r.lesson))];
  return (
    <div>
      <h1 className="page">✅ Coverage report</h1>
      <p className="muted mb-2 text-sm">
        Chinese words/sentences found on your slides: ✅ = the app drills it, ⚠️ = no drill. Gaps are shown, never auto-drilled. Slide extras (culture notes…) stay read-only.
      </p>
      <label className="mb-3 flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-5 w-5" checked={onlyGaps} onChange={(e) => setOnlyGaps(e.target.checked)} /> Only show gaps
      </label>
      {lessons.map((l) => {
        const lr = rows.filter((r) => r.lesson === l);
        const shown = onlyGaps ? lr.filter((r) => !r.covered) : lr;
        return (
          <section key={l} className="card mb-3">
            <h2 className="mb-2 font-bold">
              {l} — {lr.filter((r) => r.covered).length}/{lr.length} covered
            </h2>
            <ul className="divide-y divide-slate-200 text-sm dark:divide-slate-700">
              {shown.map((r) => (
                <li key={`${r.zh}-${r.fileId}-${r.n}`} className="flex flex-wrap items-center gap-2 py-1.5">
                  <span>{r.covered ? "✅" : "⚠️"}</span>
                  <span className="zh text-lg">{r.zh}</span>
                  <Link className="muted underline" href={slideHref(r.fileId, r.n)}>
                    slide {r.n}
                  </Link>
                  {!r.covered &&
                    (added.has(r.zh) ? (
                      <span className="chip ml-auto">added</span>
                    ) : (
                      <button
                        className="btn btn-sm ml-auto"
                        onClick={() => {
                          const g = guessFromLine(r.zh, r.line);
                          update((s) => {
                            s.customCards.push({
                              id: `${Date.now()}-${r.zh}`,
                              word: r.zh,
                              pinyin: g.pinyin || "(needs checking)",
                              meaning: g.meaning || "(needs checking)",
                              needsChecking: g.needsChecking,
                              source: `${r.lesson} slide ${r.n}`,
                            });
                          });
                        }}
                      >
                        + Add as flashcard
                      </button>
                    ))}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
