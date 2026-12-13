"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCourseware, slideHref } from "@/lib/courseware/client";
import { Speak } from "@/components/Speak";
import { isHan } from "@/lib/pinyin";

function Viewer() {
  const params = useSearchParams();
  const router = useRouter();
  const { index, loading } = useCourseware();
  const fileId = params.get("file") ?? "";
  const n = Number(params.get("n") ?? "1");
  const [showPdf, setShowPdf] = useState(false);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") router.push(slideHref(fileId, n + 1));
      if (e.key === "ArrowLeft" && n > 1) router.push(slideHref(fileId, n - 1));
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [fileId, n, router]);
  if (loading) return <p className="muted">Loading…</p>;
  if (!index) return <p>Courseware not indexed. Run <code>npm run ingest</code>.</p>;
  const file = index.files.find((f) => f.id === fileId);
  if (!file) return <p>File not found. <Link href="/courseware" className="underline">Back to the library</Link></p>;
  const page = index.pages.find((p) => p.fileId === fileId && p.n === n);
  const pdfUrl = file.kind === "pdf" ? `/api/courseware/file?path=${encodeURIComponent(file.path)}#page=${n}` : file.convertedPdf ? `/api/courseware/converted?f=${encodeURIComponent(file.convertedPdf)}#page=${n}` : null;
  return (
    <div>
      <Link href="/courseware" className="muted text-sm underline">
        ← Library
      </Link>
      <h1 className="page mt-1">
        {file.label} <span className="muted text-base font-normal">— {file.kind === "pptx" ? "slide" : "page"} {n}/{file.pages}</span>
      </h1>
      <div className="mb-3 flex flex-wrap gap-2">
        <Link className={`btn ${n <= 1 ? "pointer-events-none opacity-40" : ""}`} href={slideHref(fileId, Math.max(1, n - 1))}>
          ← Prev
        </Link>
        <Link className={`btn ${n >= file.pages ? "pointer-events-none opacity-40" : ""}`} href={slideHref(fileId, Math.min(file.pages, n + 1))}>
          Next →
        </Link>
        <select className="btn" value={n} onChange={(e) => router.push(slideHref(fileId, Number(e.target.value)))}>
          {Array.from({ length: file.pages }, (_, k) => (
            <option key={k} value={k + 1}>
              {file.kind === "pptx" ? "Slide" : "Page"} {k + 1}
            </option>
          ))}
        </select>
        {pdfUrl && (
          <>
            <button className="btn" onClick={() => setShowPdf((s) => !s)}>
              {showPdf ? "Hide" : "Show"} {file.kind === "pptx" ? "designed slide (PDF)" : "PDF page"}
            </button>
            <a className="btn" href={pdfUrl} target="_blank" rel="noreferrer">
              Open in new tab
            </a>
          </>
        )}
      </div>
      {showPdf && pdfUrl && <iframe src={pdfUrl} className="mb-3 h-[70vh] w-full rounded-lg border" title="PDF" />}
      {!page ? (
        <p className="muted">No text on this {file.kind === "pptx" ? "slide" : "page"}.</p>
      ) : (
        <div className="space-y-3">
          <div className="card">
            {page.text ? (
              page.text.split("\n").map((line, k) => (
                <div key={k} className="flex items-start gap-2 py-0.5">
                  <p className={`flex-1 ${Array.from(line).some(isHan) ? "zh text-xl" : ""}`}>{line}</p>
                  {Array.from(line).some(isHan) && <Speak text={line} />}
                </div>
              ))
            ) : (
              <p className="muted">(no text)</p>
            )}
          </div>
          {page.audio.length > 0 && (
            <div className="card">
              <p className="mb-2 font-semibold">🎙️ Teacher audio</p>
              {page.audio.map((a) => (
                <audio key={a} controls src={`/api/courseware/media?p=${encodeURIComponent(a)}`} className="mb-2 w-full" />
              ))}
            </div>
          )}
          {page.notes && (
            <div className="card">
              <p className="mb-1 font-semibold">Speaker notes</p>
              <p className="whitespace-pre-line text-sm">{page.notes}</p>
            </div>
          )}
          {page.images.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {page.images.map((im) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={im} src={`/api/courseware/media?p=${encodeURIComponent(im)}`} alt="" className="w-full rounded-lg border bg-white" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="muted">Loading…</p>}>
      <Viewer />
    </Suspense>
  );
}
