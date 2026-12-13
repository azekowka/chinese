/**
 * npm run fetch-courseware -- <Google Drive folder link>
 *
 * Downloads a *publicly shared* Google Drive folder into courseware/,
 * keeping its subfolder names (e.g. "class ppts", "useful stuff for final
 * from teacher"). Only .pdf and .pptx files are fetched — that is all
 * `npm run ingest` reads. Files that are already there with the same bytes
 * are skipped, so it is safe to run again. Byte-identical duplicates inside
 * the Drive folder are downloaded once.
 *
 * The link is passed on the command line on purpose: it is never stored in
 * the repository.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { resolveInside } from "../src/lib/courseware/safePath";

const ROOT = path.join(process.cwd(), "courseware");
const WANTED = /\.(pdf|pptx)$/i;

function folderId(arg: string | undefined): string {
  if (!arg) {
    console.error("Usage: npm run fetch-courseware -- <Google Drive folder link or id>");
    process.exit(1);
  }
  const m = arg.match(/folders\/([A-Za-z0-9_-]{10,})/) ?? arg.match(/[?&]id=([A-Za-z0-9_-]{10,})/) ?? arg.match(/^([A-Za-z0-9_-]{10,})$/);
  if (!m) {
    console.error(`Not a Google Drive folder link: ${arg}`);
    process.exit(1);
  }
  return m[1];
}

function decodeHtml(s: string) {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");
}

interface Entry {
  id: string;
  title: string;
  folder: boolean;
}

async function get(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { redirect: "follow" });
      if (res.ok) return res;
      if (attempt >= 3 || res.status < 500) throw new Error(`HTTP ${res.status} for ${url}`);
    } catch (e) {
      if (attempt >= 3) throw e;
    }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}

/** Public folder listing via Drive's embedded folder view (no API key needed). */
async function list(id: string): Promise<Entry[]> {
  const html = await (await get(`https://drive.google.com/embeddedfolderview?id=${id}`)).text();
  const out: Entry[] = [];
  const re = /<div class="flip-entry" id="entry-([A-Za-z0-9_-]+)"[\s\S]*?<a href="([^"]*)"[\s\S]*?flip-entry-title">([^<]*)</g;
  for (let m; (m = re.exec(html)); ) out.push({ id: m[1], title: decodeHtml(m[3]).trim(), folder: m[2].includes("/folders/") });
  if (!out.length && !/flip-list/.test(html)) throw new Error("Could not read the folder. Is it shared as 'Anyone with the link'?");
  return out;
}

/** A Drive name is used as one path segment only. */
function safeSegment(name: string): string | null {
  const s = name.normalize("NFC").trim();
  if (!s || s === "." || s === ".." || /[\/\\\0]/.test(s)) return null;
  return s;
}

const sha = (b: Buffer | Uint8Array) => crypto.createHash("sha256").update(b).digest("hex");

type Stats = Record<"downloaded" | "unchanged" | "duplicates" | "skipped" | "failed", number>;

async function walk(id: string, rel: string, seen: Set<string>, stats: Stats) {
  for (const e of await list(id)) {
    const seg = safeSegment(e.title);
    if (!seg) {
      console.warn(`  ! skipped unsafe name: ${JSON.stringify(e.title)}`);
      stats.skipped++;
      continue;
    }
    const childRel = rel ? `${rel}/${seg}` : seg;
    if (e.folder) {
      await walk(e.id, childRel, seen, stats);
      continue;
    }
    if (!WANTED.test(seg)) {
      console.log(`  - not a PDF/PPTX, skipped: ${childRel}`);
      stats.skipped++;
      continue;
    }
    const buf = Buffer.from(await (await get(`https://drive.usercontent.google.com/download?id=${e.id}&export=download&confirm=t`)).arrayBuffer());
    const head = buf.subarray(0, 5).toString("latin1");
    if (!(head.startsWith("%PDF") || head.startsWith("PK"))) {
      console.warn(`  ! ${childRel}: Drive did not return the file (not shared publicly?)`);
      stats.failed++;
      continue;
    }
    const hash = sha(buf);
    if (seen.has(hash)) {
      console.log(`  = duplicate in Drive, skipped: ${childRel}`);
      stats.duplicates++;
      continue;
    }
    seen.add(hash);
    const target = resolveInside(ROOT, childRel);
    if (!target) {
      console.warn(`  ! refused path: ${childRel}`);
      stats.skipped++;
      continue;
    }
    if (fs.existsSync(target) && sha(fs.readFileSync(target)) === hash) {
      console.log(`  ✓ already up to date: ${childRel}`);
      stats.unchanged++;
      continue;
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, buf);
    console.log(`  ↓ ${childRel} (${Math.round(buf.length / 1024)} KB)`);
    stats.downloaded++;
  }
}

async function main() {
  const id = folderId(process.argv[2]);
  console.log("Fetching the shared Drive folder into courseware/ …\n");
  const stats: Stats = { downloaded: 0, unchanged: 0, duplicates: 0, skipped: 0, failed: 0 };
  await walk(id, "", new Set(), stats);
  console.log(
    `\nDone: ${stats.downloaded} downloaded, ${stats.unchanged} already up to date, ${stats.duplicates} duplicates skipped, ${stats.skipped} other files skipped, ${stats.failed} failed.`,
  );
  console.log("Next: npm run ingest");
  if (stats.failed) process.exitCode = 1;
}

main().catch((e) => {
  console.error(`\nFailed: ${(e as Error).message}`);
  process.exit(1);
});
