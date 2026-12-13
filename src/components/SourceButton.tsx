"use client";
import Link from "next/link";
import { useState } from "react";
import { findSources, loadIndex, slideHref, type SourceHit } from "@/lib/courseware/client";

export function SourceButton({ zh, lesson }: { zh?: string; lesson?: number | null }) {
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<SourceHit[] | null>(null);
  const [noIndex, setNoIndex] = useState(false);
  if (!zh) return null;
  const toggle = async () => {
    if (open) return setOpen(false);
    setOpen(true);
    const idx = await loadIndex();
    if (!idx) {
      setNoIndex(true);
      return;
    }
    setHits(findSources(idx, zh, lesson));
  };
  return (
    <span className="no-print relative inline-block">
      <button type="button" className="btn btn-sm" onClick={toggle} title="Find this in your courseware">
        📖 Source
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-1 w-72 max-w-[85vw] rounded-lg border border-slate-200 bg-white p-2 text-left text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-1 flex items-center justify-between">
            <span className="zh font-semibold">{zh.length > 16 ? zh.slice(0, 16) + "…" : zh}</span>
            <button className="btn btn-sm" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
          {noIndex && (
            <p className="muted">
              Courseware not indexed yet. Copy your files into <code>courseware/</code> and run <code>npm run ingest</code>.
            </p>
          )}
          {hits && hits.length === 0 && <p className="muted">Not found in the slides (it may be the teacher&apos;s review-sheet wording).</p>}
          {hits?.map((h) => (
            <Link
              key={`${h.file.id}-${h.page.n}`}
              href={slideHref(h.file.id, h.page.n)}
              className="block rounded px-2 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {h.file.lesson ? `Lesson ${h.file.lesson}${h.file.part ? `, Part ${h.file.part}` : ""}` : h.file.label}, {h.file.kind === "pptx" ? "slide" : "page"} {h.page.n}
              {!h.exact && <span className="muted"> (partial)</span>}
              <div className="muted truncate text-xs">{h.file.name}</div>
            </Link>
          ))}
        </div>
      )}
    </span>
  );
}
