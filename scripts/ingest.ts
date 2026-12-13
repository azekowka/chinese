/**
 * npm run ingest — index the student's courseware/ folder.
 *   PPTX: text + speaker notes per slide, images and audio (mapped via _rels),
 *         optional PDF conversion with LibreOffice (skipped if not installed).
 *   PDF:  text per page (unpdf).
 * Writes data/courseware-index.json and data/ingest-report.json, extracts
 * media to data/media/, then refreshes DATA_REVIEW.md.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { KNOWN_FILES, matchKnown, guessGroup, normalizeName } from "../src/lib/courseware/catalog";
import { parsePptx, detectPart } from "../src/lib/courseware/parsePptx";
import type { CwFile, CwIndex, CwPage } from "../src/lib/courseware/types";

const ROOT = process.cwd();
const CW = path.join(ROOT, "courseware");
const DATA = path.join(ROOT, "data");
const MEDIA = path.join(DATA, "media");
const CONVERTED = path.join(DATA, "converted");

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name.startsWith("~$")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function slug(rel: string) {
  const base = normalizeName(path.basename(rel))
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-|-$/g, "");
  const h = crypto.createHash("sha1").update(rel).digest("hex").slice(0, 6);
  return `${base || "file"}-${h}`;
}

function findSoffice(): string | null {
  const candidates = [
    "soffice",
    "libreoffice",
    "/Applications/LibreOffice.app/Contents/MacOS/soffice",
    "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
    "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
  ];
  for (const c of candidates) {
    try {
      execFileSync(c, ["--version"], { stdio: "ignore", timeout: 20000 });
      return c;
    } catch {
      /* try next */
    }
  }
  return null;
}

async function pdfPages(buf: Buffer): Promise<string[]> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const { text } = await extractText(pdf, { mergePages: false });
  return Array.isArray(text) ? text : [text];
}

/** --if-stale: skip when the index is newer than every courseware file. */
function indexIsFresh(): boolean {
  const idx = path.join(DATA, "courseware-index.json");
  if (!fs.existsSync(idx) || !fs.existsSync(CW)) return false;
  const t = fs.statSync(idx).mtimeMs;
  return walk(CW).every((f) => fs.statSync(f).mtimeMs <= t);
}

async function main() {
  if (process.argv.includes("--if-stale") && indexIsFresh()) {
    console.log("courseware index is up to date.");
    return;
  }
  if (process.argv.includes("--if-stale") && !fs.existsSync(CW)) {
    console.log("No courseware/ folder: nothing to index.");
    return;
  }
  console.log("CLC1101 courseware ingest\n");
  if (!fs.existsSync(CW)) {
    console.log(`No courseware/ folder found at ${CW}.`);
    console.log("Copy your Blackboard files there (see README), then run `npm run ingest` again.");
  }
  fs.mkdirSync(DATA, { recursive: true });
  const all = walk(CW).filter((f) => /\.(pdf|pptx)$/i.test(f));
  const files: CwFile[] = [];
  const pages: CwPage[] = [];
  const duplicates: CwIndex["duplicates"] = [];
  const warnings: string[] = [];
  const byHash = new Map<string, string>();
  const soffice = all.some((f) => /\.pptx$/i.test(f)) ? findSoffice() : null;
  if (all.some((f) => /\.pptx$/i.test(f)))
    console.log(soffice ? `LibreOffice found (${soffice}): PPTX will also be converted to PDF.` : "LibreOffice not found: skipping PPTX → PDF conversion (text viewer still works).");

  // stable order; among identical copies the first one is kept, so names
  // without a "(1)" download suffix sort before their suffixed copies
  const dlSuffix = (f: string) => (/\s*\(\d+\)(?=\.[a-z0-9]+$)/i.test(path.basename(f)) ? 1 : 0);
  all.sort((a, b) => dlSuffix(a) - dlSuffix(b) || a.localeCompare(b));
  fs.rmSync(MEDIA, { recursive: true, force: true });

  for (const abs of all) {
    const rel = path.relative(CW, abs).split(path.sep).join("/");
    const buf = fs.readFileSync(abs);
    const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    if (byHash.has(sha256)) {
      duplicates.push({ kept: byHash.get(sha256)!, skipped: rel });
      continue;
    }
    byHash.set(sha256, rel);
    const name = path.basename(rel);
    const known = matchKnown(name);
    const g = known ?? { ...guessGroup(name), label: name.replace(/\.[^.]+$/, "") };
    const kind = /\.pptx$/i.test(name) ? "pptx" : "pdf";
    const id = slug(rel);
    const file: CwFile = {
      id,
      path: rel,
      name,
      label: known?.label ?? (g as { label: string }).label,
      group: g.group,
      lesson: g.lesson,
      part: g.part,
      kind,
      pages: 0,
      sha256,
      convertedPdf: null,
      audioCount: 0,
    };
    if (!known) warnings.push(`Unrecognised file name "${rel}" — guessed group ${g.group}${g.part ? ` part ${g.part}` : ""}.`);
    try {
      if (kind === "pptx") {
        const { slides, zip } = await parsePptx(buf);
        const detected = slides[0] ? detectPart(slides[0].text) : null;
        if (file.lesson && detected && file.part && detected !== file.part) {
          warnings.push(
            `Part mapping fixed: "${rel}" was mapped to Lesson ${file.lesson} Part ${file.part}, but its first slide says Part ${detected}. Using Part ${detected}.`,
          );
          file.part = detected;
        }
        for (const s of slides) {
          const images: string[] = [];
          const audio: string[] = [];
          for (const m of s.media) {
            const fname = path.posix.basename(m.zipPath);
            const outDir = path.join(MEDIA, id);
            const out = path.join(outDir, fname);
            if (!fs.existsSync(out)) {
              fs.mkdirSync(outDir, { recursive: true });
              fs.writeFileSync(out, await zip.file(m.zipPath)!.async("nodebuffer"));
            }
            (m.type === "image" ? images : audio).push(`${id}/${fname}`);
          }
          file.audioCount += audio.length;
          pages.push({ fileId: id, lesson: file.lesson, part: file.part, kind: "pptx", n: s.n, text: s.text, notes: s.notes, images, audio });
        }
        file.pages = slides.length;
        if (soffice) {
          fs.mkdirSync(CONVERTED, { recursive: true });
          const target = path.join(CONVERTED, `${id}.pdf`);
          const stale = !fs.existsSync(target) || fs.statSync(target).mtimeMs < fs.statSync(abs).mtimeMs;
          if (stale) {
            const tmp = path.join(CONVERTED, `tmp-${id}`);
            fs.mkdirSync(tmp, { recursive: true });
            try {
              execFileSync(soffice, ["--headless", "--convert-to", "pdf", "--outdir", tmp, abs], { stdio: "ignore", timeout: 180000 });
              const made = fs.readdirSync(tmp).find((f) => f.endsWith(".pdf"));
              if (made) fs.renameSync(path.join(tmp, made), target);
            } catch (e) {
              warnings.push(`LibreOffice could not convert "${rel}": ${(e as Error).message.split("\n")[0]}`);
            }
            fs.rmSync(tmp, { recursive: true, force: true });
          }
          if (fs.existsSync(target)) file.convertedPdf = `${id}.pdf`;
        }
      } else {
        const texts = await pdfPages(buf);
        texts.forEach((t, i) =>
          pages.push({ fileId: id, lesson: file.lesson, part: file.part, kind: "pdf", n: i + 1, text: t.trim(), notes: "", images: [], audio: [] }),
        );
        file.pages = texts.length;
      }
    } catch (e) {
      warnings.push(`Could not read "${rel}": ${(e as Error).message}`);
    }
    files.push(file);
  }

  // missing known files
  const presentNorm = new Set([...files.map((f) => normalizeName(f.name)), ...duplicates.map((d) => normalizeName(path.basename(d.skipped)))]);
  const missing = KNOWN_FILES.filter((k) => !presentNorm.has(normalizeName(k.name))).map((k) => (k.folder ? `${k.folder}/${k.name}` : k.name));

  // drop converted PDFs of files that are gone or changed
  if (fs.existsSync(CONVERTED)) {
    const keep = new Set(files.map((f) => f.convertedPdf).filter(Boolean));
    for (const f of fs.readdirSync(CONVERTED)) if (!keep.has(f)) fs.rmSync(path.join(CONVERTED, f), { recursive: true, force: true });
  }
  const index: CwIndex = { generatedAt: new Date().toISOString(), files, pages, missing, duplicates, warnings };
  fs.writeFileSync(path.join(DATA, "courseware-index.json"), JSON.stringify(index));
  fs.writeFileSync(path.join(DATA, "ingest-report.json"), JSON.stringify({ ...index, pages: undefined }, null, 2));

  // summary
  console.log(`\nFiles found: ${files.length}`);
  for (const f of files) {
    const what = f.kind === "pptx" ? "slides" : "pages";
    const extra = f.kind === "pptx" ? `, ${pages.filter((p) => p.fileId === f.id).reduce((n, p) => n + p.images.length, 0)} images, ${f.audioCount} audio${f.convertedPdf ? ", PDF converted" : ""}` : "";
    console.log(`  [${f.group}${f.part ? ` P${f.part}` : ""}] ${f.path} — ${f.pages} ${what}${extra}`);
  }
  console.log(`\nTotal slides/pages: ${pages.length} · audio clips: ${files.reduce((n, f) => n + f.audioCount, 0)}`);
  console.log(`Duplicates skipped: ${duplicates.length}`);
  for (const d of duplicates) console.log(`  ${d.skipped} (same bytes as ${d.kept})`);
  console.log(`Missing files: ${missing.length}`);
  for (const m of missing) console.log(`  ${m}`);
  if (warnings.length) {
    console.log(`Warnings:`);
    for (const w of warnings) console.log(`  ${w}`);
  }

  // refresh DATA_REVIEW.md
  try {
    const { writeDataReview } = await import("../src/qa/review");
    await writeDataReview();
    console.log("\nDATA_REVIEW.md updated.");
  } catch (e) {
    console.log(`\n(DATA_REVIEW.md not updated: ${(e as Error).message})`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
