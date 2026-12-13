"use client";
import { plural } from "@/lib/plural";
import Link from "next/link";
import { useCourseware, slideHref } from "@/lib/courseware/client";
import { GROUP_LABEL, GROUP_ORDER, KNOWN_FILES } from "@/lib/courseware/catalog";
import { useSettings } from "@/lib/store";

export default function CoursewarePage() {
  const { index, loading } = useCourseware();
  const settings = useSettings();
  if (loading) return <p className="muted">Loading courseware index…</p>;
  if (!index)
    return (
      <div>
        <h1 className="page">📚 Courseware library</h1>
        <div className="card border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
          <p className="font-semibold">⚠️ Missing courseware — not indexed yet.</p>
          <p className="mt-2 text-sm">
            The app works on its built-in data, but to see your slides: copy your Blackboard files into <code>courseware/</code> in the project folder (keep
            the sub-folders <code>class ppts/</code> and <code>useful stuff for final from teacher/</code>), then run:
          </p>
          <pre className="mt-2 overflow-x-auto rounded bg-slate-900 p-2 text-sm text-slate-100">npm run ingest</pre>
          <p className="mt-2 text-sm">Files in a Google Drive folder shared as &quot;Anyone with the link&quot;? Download them first with:</p>
          <pre className="mt-2 overflow-x-auto rounded bg-slate-900 p-2 text-sm text-slate-100">npm run fetch-courseware -- &quot;&lt;folder link&gt;&quot;</pre>
          <p className="mt-2 text-sm">Expected files:</p>
          <ul className="muted mt-1 list-disc pl-5 text-xs">
            {KNOWN_FILES.map((k) => (
              <li key={k.name}>{k.folder ? `${k.folder}/` : ""}{k.name}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  const filter = settings.lessons;
  const groups = GROUP_ORDER.map((g) => ({ g, files: index.files.filter((f) => f.group === g) }))
    .filter((x) => x.files.length)
    .filter((x) => !filter.length || !x.g.startsWith("L") || filter.includes(x.g.slice(1)));
  return (
    <div>
      <h1 className="page">📚 Courseware library</h1>
      <p className="muted mb-3 text-sm">
        Indexed {new Date(index.generatedAt).toLocaleString()} · {plural(index.files.length, "file")} · {plural(index.pages.length, "slide/page", "slides/pages")} ·{" "}
        {plural(index.files.reduce((n, f) => n + f.audioCount, 0), "audio clip")}. Slides are read-only reference; drills come from the teacher&apos;s review sheets.
      </p>
      {index.missing.length > 0 && (
        <div className="card mb-3 border-amber-300 bg-amber-50 text-sm dark:border-amber-800 dark:bg-amber-950">
          ⚠️ Missing courseware: {index.missing.join(", ")}
        </div>
      )}
      {index.warnings.length > 0 && (
        <details className="card mb-3 text-sm">
          <summary className="cursor-pointer">Ingest notes ({index.warnings.length})</summary>
          <ul className="mt-2 list-disc pl-5">
            {index.warnings.map((w, k) => (
              <li key={k}>{w}</li>
            ))}
          </ul>
        </details>
      )}
      <div className="space-y-4">
        {groups.map(({ g, files }) => (
          <section key={g} className="card">
            <h2 className="mb-2 font-semibold">{GROUP_LABEL[g]}</h2>
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
              {files.map((f) => (
                <li key={f.id} className="flex flex-wrap items-center gap-2 py-2">
                  <span className="flex-1">
                    {f.kind === "pptx" ? "🖥️" : "📄"} {f.label}
                    {f.part ? <span className="chip ml-2">Part {f.part}</span> : null}
                    <span className="muted block text-xs">
                      {f.path} · {f.pages} {f.kind === "pptx" ? "slides" : "pages"}
                      {f.audioCount ? ` · 🎙️ ${f.audioCount} audio` : ""}
                    </span>
                  </span>
                  <Link className="btn btn-sm" href={slideHref(f.id, 1)}>
                    View slides/text
                  </Link>
                  {f.kind === "pdf" && (
                    <a className="btn btn-sm" href={`/api/courseware/file?path=${encodeURIComponent(f.path)}`} target="_blank" rel="noreferrer">
                      Open PDF
                    </a>
                  )}
                  {f.convertedPdf && (
                    <a className="btn btn-sm" href={`/api/courseware/converted?f=${encodeURIComponent(f.convertedPdf)}`} target="_blank" rel="noreferrer">
                      Slides as PDF
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {index.duplicates.length > 0 && (
        <p className="muted mt-3 text-xs">Duplicates skipped: {index.duplicates.map((d) => d.skipped).join(", ")}</p>
      )}
    </div>
  );
}
