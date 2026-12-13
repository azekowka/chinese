"use client";
import { plural } from "@/lib/plural";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCourseware, slideHref } from "@/lib/courseware/client";
import { stripTones, hanOnly } from "@/lib/pinyin";
import { pinyinFor } from "@/data/dictionary";

const norm = (s: string) => stripTones(s.toLowerCase()).replace(/\s+/g, "");

export default function SearchPage() {
  const { index, loading } = useCourseware();
  const [q, setQ] = useState("");
  const docs = useMemo(
    () =>
      index?.pages.map((p) => ({
        p,
        file: index.files.find((f) => f.id === p.fileId)!,
        // + pinyin assembled from course data, so "guixing" finds 贵姓 on slides without pinyin
        hay: norm(`${p.text}\n${p.notes}`) + "\n" + `${p.text}\n${p.notes}`
            .split("\n")
            .map((l) => norm(pinyinFor(hanOnly(l)).replace(/\?/g, "")))
            .join("\n"),
      })) ?? [],
    [index],
  );
  const results = useMemo(() => {
    const needle = norm(q);
    if (needle.length < 1) return [];
    return docs
      .map((d) => ({ ...d, count: d.hay.split(needle).length - 1 }))
      .filter((d) => d.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 60);
  }, [q, docs]);
  const snippet = (text: string) => {
    const lines = text.split("\n");
    const needle = norm(q);
    const hit = lines.find((l) => norm(l).includes(needle)) ?? lines[0] ?? "";
    return hit.length > 120 ? hit.slice(0, 120) + "…" : hit;
  };
  return (
    <div>
      <h1 className="page">🔎 Search the courseware</h1>
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Chinese (喜欢), pinyin (xihuan or xǐ huan) or English (hobby)"
        className="mb-3 min-h-12 w-full field px-3 text-lg"
      />
      {loading && <p className="muted">Loading index…</p>}
      {!loading && !index && <p>Courseware not indexed. Copy your files into <code>courseware/</code> and run <code>npm run ingest</code>.</p>}
      {q && index && <p className="muted mb-2 text-sm">{plural(results.length, "slide/page", "slides/pages")}</p>}
      <ul className="space-y-2">
        {results.map((r) => (
          <li key={`${r.p.fileId}-${r.p.n}`}>
            <Link href={slideHref(r.p.fileId, r.p.n)} className="card block pressable hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <div className="text-sm font-semibold">
                {r.file.label} — {r.file.kind === "pptx" ? "slide" : "page"} {r.p.n} <span className="muted">({r.count}×)</span>
              </div>
              <div className="zh muted truncate">{snippet(r.p.text || r.p.notes)}</div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
