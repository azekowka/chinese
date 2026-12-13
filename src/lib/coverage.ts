/** Courseware ↔ app coverage (used by /coverage and DATA_REVIEW.md). */
import type { CwIndex } from "./courseware/types";
import { hanOnly } from "./pinyin";

export interface CoverageRow {
  zh: string;
  lesson: string;
  fileId: string;
  n: number;
  covered: boolean;
  line: string; // the slide line it came from (for pinyin / meaning)
}

/** Chinese runs (≥ 2 chars) on each slide/page line. */
export function slideSegments(text: string): { zh: string; line: string }[] {
  const out: { zh: string; line: string }[] = [];
  for (const line of text.split("\n")) {
    const runs = line.match(/[一-鿿〇]{2,}/gu) ?? [];
    for (const r of runs) out.push({ zh: r, line: line.trim() });
  }
  return out;
}

export function lessonKey(lesson: number | null, group: string) {
  return lesson ? `L${lesson}` : group;
}

export function coverage(index: CwIndex, corpus: string): CoverageRow[] {
  const groupOf = new Map(index.files.map((f) => [f.id, f.group]));
  const rows: CoverageRow[] = [];
  const seen = new Set<string>();
  for (const p of index.pages) {
    const lesson = lessonKey(p.lesson, groupOf.get(p.fileId) ?? "other");
    for (const s of slideSegments(`${p.text}`)) {
      const key = `${lesson}|${s.zh}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ zh: s.zh, lesson, fileId: p.fileId, n: p.n, covered: corpus.includes(s.zh), line: s.line });
    }
  }
  return rows;
}

/** Guess pinyin / English for a gap word from the slide line it came from. */
export function guessFromLine(zh: string, line: string): { pinyin: string; meaning: string; needsChecking: boolean } {
  const rest = line.replace(zh, " ").replace(/[一-鿿]+/gu, " ");
  const tokens = rest.split(/[\s,，;；:：()（）\-–—|]+/).filter(Boolean);
  const isPy = (t: string) => /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/i.test(t);
  const py = tokens.filter(isPy);
  const en = tokens.filter((t) => !isPy(t) && /^[a-z'.?!]+$/i.test(t));
  const pinyin = py.join(" ").toLowerCase();
  const meaning = en.join(" ");
  const syllables = hanOnly(zh).length;
  const ok = pinyin.split(" ").filter(Boolean).length === syllables && meaning.length > 0;
  return { pinyin, meaning, needsChecking: !ok };
}
