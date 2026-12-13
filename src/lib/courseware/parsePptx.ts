/** PPTX → per-slide text, notes, images and audio (jszip; no Office needed). */
import JSZip from "jszip";
import path from "node:path";

export interface ParsedSlide {
  n: number;
  text: string;
  notes: string;
  media: { zipPath: string; type: "image" | "audio" }[];
}

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".bmp", ".svg", ".webp"]);
const AUDIO_EXT = new Set([".mp3", ".wav", ".m4a", ".aac", ".ogg", ".wma", ".mp4"]);

function decode(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, "&");
}

/** All <a:t> text, one line per <a:p> paragraph. */
export function extractParagraphs(xml: string): string[] {
  const paras = xml.split(/<a:p[ >]/).slice(1);
  const out: string[] = [];
  for (const p of paras) {
    const body = p.split("</a:p>")[0];
    const texts = [...body.matchAll(/<a:t>([\s\S]*?)<\/a:t>|<a:t\/>/g)].map((m) => decode(m[1] ?? ""));
    const line = texts.join("").trim();
    if (line) out.push(line);
  }
  return out;
}

function parseRels(xml: string): { id: string; type: string; target: string; external: boolean }[] {
  return [...xml.matchAll(/<Relationship\b([^>]*?)\/?>/g)].map((m) => {
    const attr = (name: string) => m[1].match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "";
    return { id: attr("Id"), type: attr("Type"), target: attr("Target"), external: attr("TargetMode") === "External" };
  });
}

function resolveTarget(fromDir: string, target: string) {
  return path.posix.normalize(path.posix.join(fromDir, target));
}

/** Slide XML paths in presentation order (presentation.xml), falling back to numeric order. */
export async function slideOrder(zip: JSZip): Promise<string[]> {
  const numeric = Object.keys(zip.files)
    .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
    .sort((a, b) => Number(a.match(/(\d+)\.xml$/)![1]) - Number(b.match(/(\d+)\.xml$/)![1]));
  const pres = await zip.file("ppt/presentation.xml")?.async("string");
  const presRels = await zip.file("ppt/_rels/presentation.xml.rels")?.async("string");
  if (!pres || !presRels) return numeric;
  const rels = new Map(parseRels(presRels).map((r) => [r.id, r.target]));
  const ordered = [...pres.matchAll(/<p:sldId\b[^>]*\br:id="([^"]+)"/g)]
    .map((m) => rels.get(m[1]))
    .filter((t): t is string => !!t)
    .map((t) => resolveTarget("ppt", t))
    .filter((p) => zip.file(p));
  return ordered.length ? ordered : numeric;
}

export async function parsePptx(buf: Buffer | Uint8Array): Promise<{ slides: ParsedSlide[]; zip: JSZip }> {
  const zip = await JSZip.loadAsync(buf);
  const order = await slideOrder(zip);
  const slides: ParsedSlide[] = [];
  for (let i = 0; i < order.length; i++) {
    const slidePath = order[i];
    const xml = (await zip.file(slidePath)?.async("string")) ?? "";
    const relsPath = slidePath.replace(/slides\/(slide\d+\.xml)$/, "slides/_rels/$1.rels");
    const relsXml = (await zip.file(relsPath)?.async("string")) ?? "";
    const rels = parseRels(relsXml);
    const media: ParsedSlide["media"] = [];
    let notes = "";
    for (const r of rels) {
      if (r.external) continue;
      const target = resolveTarget("ppt/slides", r.target);
      if (/\/notesSlide$/.test(r.type)) {
        const nx = (await zip.file(target)?.async("string")) ?? "";
        notes = extractParagraphs(nx)
          .filter((l) => !/^\d+$/.test(l))
          .join("\n");
        continue;
      }
      const ext = path.posix.extname(target).toLowerCase();
      if (!zip.file(target)) continue;
      if (IMAGE_EXT.has(ext)) media.push({ zipPath: target, type: "image" });
      else if (AUDIO_EXT.has(ext)) media.push({ zipPath: target, type: "audio" });
    }
    // de-duplicate (the same media can be referenced twice, e.g. audio + its icon rel)
    const seen = new Set<string>();
    const uniq = media.filter((m) => (seen.has(m.zipPath) ? false : (seen.add(m.zipPath), true)));
    slides.push({ n: i + 1, text: extractParagraphs(xml).join("\n"), notes, media: uniq });
  }
  return { slides, zip };
}

/** "Part 1"/"Part 2" (or （2）) stated on the first slide, if any. */
export function detectPart(firstSlideText: string): number | null {
  const t = firstSlideText.normalize("NFKC");
  const m = t.match(/part\s*([12])\b/i) ?? t.match(/\(([12])\)/);
  return m ? Number(m[1]) : null;
}
