/**
 * DATA_REVIEW.md generator (dev only — uses pinyin-pro, never shipped to the UI).
 * The data is NEVER changed here; differences are only reported.
 */
import fs from "node:fs";
import path from "node:path";
import { pinyin as pp } from "pinyin-pro";
import { WRITING_CHARS, BONUS_CHARS } from "@/data/writingChars";
import { ALL_REC_CHARS } from "@/data/recognitionChars";
import { VOCAB_DECKS, NAMES } from "@/data/vocab";
import { PATTERNS } from "@/data/patterns";
import { YIBU_ITEMS, SANDHI_ITEMS, NEUTRAL_WORDS, ERHUA } from "@/data/pinyin";
import { RADICALS } from "@/data/radicals";
import { BASIC_STROKES, LIUSHU } from "@/data/strokes";
import { corpusItems, corpusText } from "@/data/corpus";
import { PINYIN_ALIGN_FAILURES, pinyinFor } from "@/data/dictionary";
import { PASSAGES } from "@/data/reading";
import { LISTENING_ITEMS } from "@/data/listening";
import { coverage } from "@/lib/coverage";
import { hanOnly, stripTones, syllables, toneOf } from "@/lib/pinyin";
import type { CwIndex } from "@/lib/courseware/types";

export type Category = "match" | "neutral tone" | "一/不 tone change" | "儿化 spelling" | "觉/乐 reading" | "3+3 sandhi" | "unexpected";

export interface PinyinCheck {
  zh: string;
  data: string;
  lib: string;
  where: string;
  categories: Category[];
}

function libPinyin(zh: string): string[] {
  return (pp(hanOnly(zh), { toneType: "symbol", type: "array", toneSandhi: false } as never) as unknown as string[]).map((s) =>
    s.toLowerCase(),
  );
}

export function checkPinyin(zh: string, data: string, where: string): PinyinCheck {
  const h = Array.from(hanOnly(zh));
  const d = syllables(data.split("/")[0]);
  const l = libPinyin(zh);
  const cats = new Set<Category>();
  if (d.join(" ") === l.join(" ")) return { zh, data, lib: l.join(" "), where, categories: ["match"] };
  if (d.length !== l.length) {
    if (h.includes("儿") && d.some((s) => s.length > 1 && s.endsWith("r") && !/^[eéèēě]r$/.test(s))) cats.add("儿化 spelling");
    else cats.add("unexpected");
    return { zh, data, lib: l.join(" "), where, categories: [...cats] };
  }
  for (let i = 0; i < d.length; i++) {
    if (d[i] === l[i]) continue;
    const ch = h[i];
    if (toneOf(d[i]) === 0 && stripTones(d[i]) === stripTones(l[i])) cats.add("neutral tone");
    else if ((ch === "一" || ch === "不") && stripTones(d[i]) === stripTones(l[i])) cats.add("一/不 tone change");
    else if (ch === "觉" || ch === "乐") cats.add("觉/乐 reading");
    else if (toneOf(d[i]) === 2 && toneOf(l[i]) === 3 && stripTones(d[i]) === stripTones(l[i]) && toneOf(l[i + 1] ?? "") === 3) cats.add("3+3 sandhi");
    else cats.add("unexpected");
  }
  return { zh, data, lib: l.join(" "), where, categories: [...cats] };
}

export function runPinyinChecks(): PinyinCheck[] {
  const items: [string, string, string][] = [];
  for (const c of [...WRITING_CHARS, ...BONUS_CHARS]) items.push([c.char, c.pinyin, "6.1 writing"]);
  for (const c of ALL_REC_CHARS) for (const r of c.pinyin.split("/")) items.push([c.char, r.trim(), `6.4 ${c.deck}`]);
  for (const d of VOCAB_DECKS) for (const v of d.items) items.push([v.word, v.pinyin, `6.12 ${d.title}`]);
  for (const n of NAMES) items.push([n.word, n.pinyin, "names"]);
  for (const p of PATTERNS) {
    const hs = p.example.split("/");
    const ps = p.pinyin.split("/");
    if (hs.length === ps.length) hs.forEach((h, i) => items.push([h, ps[i], `6.6 ${p.id} (L${p.lesson})`]));
    else items.push([p.example, p.pinyin, `6.6 ${p.id} (L${p.lesson})`]);
  }
  for (const y of YIBU_ITEMS) items.push([y.phrase, y.answer, "6.5 一/不 items"]);
  for (const s of SANDHI_ITEMS) items.push([s.phrase, s.written, "6.5 sandhi (written)"]);
  for (const n of NEUTRAL_WORDS) items.push([n.word, n.pinyin, "6.5 neutral words"]);
  for (const e of ERHUA) items.push([e.word, e.pinyin, "6.5 儿化"]);
  for (const r of RADICALS) items.push([r.radical.charAt(0), r.pinyin, "6.3 radicals"]);
  for (const s of BASIC_STROKES) items.push([s.name, s.pinyin, "6.2 stroke names"]);
  for (const l of LIUSHU) items.push([l.category, l.pinyin, "6.2 六书"]);
  return items.map(([zh, data, where]) => checkPinyin(zh, data, where));
}

/** Pinyin the app assembles (reading passages, listening reveals) vs pinyin-pro. */
export function runAssembledChecks(): PinyinCheck[] {
  const texts: [string, string][] = [
    ...PASSAGES.map((p) => [p.text, `assembled: reading ${p.id}`] as [string, string]),
    ...LISTENING_ITEMS.map((l) => [l.zh, `assembled: listening ${l.id}`] as [string, string]),
  ];
  return texts.map(([zh, where]) => checkPinyin(zh, pinyinFor(zh), where));
}

function readIndex(): CwIndex | null {
  const p = path.join(process.cwd(), "data", "courseware-index.json");
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function mdEscape(s: string) {
  return s.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

export function buildAutoSection(): string {
  const lines: string[] = [];
  const checks = runPinyinChecks();
  const counts = new Map<Category, number>();
  for (const c of checks) for (const k of c.categories) counts.set(k, (counts.get(k) ?? 0) + 1);
  lines.push("## A. Pinyin cross-check against pinyin-pro (automatic)");
  lines.push("");
  lines.push(`Checked ${checks.length} data items. pinyin-pro was run with tone marks and no tone sandhi (dictionary readings).`);
  lines.push("Expected differences (course convention, not errors): neutral tones, 一/不 changed tones, 儿化 spellings, 觉/乐 readings, 3+3 sandhi.");
  lines.push("");
  lines.push("| category | items |");
  lines.push("|---|---|");
  for (const [k, v] of [...counts.entries()].sort()) lines.push(`| ${k} | ${v} |`);
  lines.push("");
  const unexpected = checks.filter((c) => c.categories.includes("unexpected"));
  lines.push(`### A1. Unexpected pinyin differences (${unexpected.length}) — please check these`);
  lines.push("");
  if (unexpected.length) {
    lines.push("| where | hanzi | data (kept) | pinyin-pro |");
    lines.push("|---|---|---|---|");
    for (const c of unexpected) lines.push(`| ${c.where} | ${c.zh} | ${mdEscape(c.data)} | ${c.lib} |`);
  } else lines.push("None.");
  lines.push("");
  lines.push("<details><summary>A2. Expected differences (click to expand)</summary>");
  lines.push("");
  lines.push("| where | hanzi | data | pinyin-pro | why |");
  lines.push("|---|---|---|---|---|");
  for (const c of checks.filter((c) => !c.categories.includes("match") && !c.categories.includes("unexpected")))
    lines.push(`| ${c.where} | ${c.zh} | ${mdEscape(c.data)} | ${c.lib} | ${c.categories.join(", ")} |`);
  lines.push("");
  lines.push("</details>");
  lines.push("");
  const assembled = runAssembledChecks().filter((c) => c.categories.includes("unexpected"));
  lines.push(`### A3. App-assembled pinyin (reading passages, listening reveals) — unexpected differences: ${assembled.length}`);
  lines.push("");
  lines.push("Passages and listening sentences have no pinyin in Section 6, so the app assembles it from the course data (aligned pattern examples, vocabulary, then single characters).");
  if (assembled.length) {
    lines.push("");
    lines.push("| where | assembled | pinyin-pro |");
    lines.push("|---|---|---|");
    for (const c of assembled) lines.push(`| ${c.where} | ${mdEscape(c.data)} | ${c.lib} |`);
  }
  if (PINYIN_ALIGN_FAILURES.length) {
    lines.push("");
    lines.push("Hanzi/pinyin rows whose syllable count does not match the characters:");
    for (const f of PINYIN_ALIGN_FAILURES) lines.push(`- ${f}`);
  }
  lines.push("");

  lines.push("## B. Courseware cross-check");
  lines.push("");
  lines.push(
    "Written by `npm run ingest` / `npm test` to **`data/courseware-review.md`**, which is git-ignored because it quotes text from your own course files. Open it locally after ingesting.",
  );
  lines.push("");
  return lines.join("\n");
}

/** Section B: Section 6 vs your courseware. Quotes slide text, so it is written to a git-ignored file. */
export function buildCoursewareSection(): string {
  const lines: string[] = [];
  lines.push("## B. Courseware cross-check (automatic, needs `npm run ingest`)");
  lines.push("");
  const index = readIndex();
  if (!index) {
    lines.push("_No `data/courseware-index.json` yet — run `npm run ingest` after copying your files into `courseware/`._");
  } else {
    lines.push(`Index from ${index.generatedAt}: ${index.files.length} files, ${index.pages.length} slides/pages.`);
    if (index.missing.length) lines.push(`Missing courseware files: ${index.missing.join(", ")}`);
    if (index.warnings.length) {
      lines.push("");
      lines.push("Ingest warnings (incl. any Part 1/Part 2 mapping fixes):");
      for (const w of index.warnings) lines.push(`- ${w}`);
    }
    const all = hanOnly(index.pages.map((p) => `${p.text}\n${p.notes}`).join("|"));
    const items = corpusItems().filter((c) => c.kind !== "char");
    const seen = new Set<string>();
    const notFound = items.filter((c) => {
      const h = hanOnly(c.zh);
      if (seen.has(h)) return false;
      seen.add(h);
      return !all.includes(h);
    });
    lines.push("");
    lines.push(`### B1. Section 6 words/sentences not found verbatim in the courseware text (${notFound.length})`);
    lines.push("These may simply be the teacher's review-sheet wording — that's fine.");
    lines.push("");
    for (const c of notFound) lines.push(`- ${c.zh} — ${c.where}`);
    const gaps = coverage(index, corpusText()).filter((r) => !r.covered);
    lines.push("");
    lines.push(`### B2. Chinese on slides/pages with no drill in the app (${gaps.length}) — same list as /coverage`);
    lines.push("");
    const fileName = new Map(index.files.map((f) => [f.id, f.path]));
    for (const g of gaps) lines.push(`- [${g.lesson}] ${g.zh} — ${fileName.get(g.fileId)} #${g.n}`);
  }
  lines.push("");
  return lines.join("\n");
}

const START = "<!-- AUTO-START -->";
const END = "<!-- AUTO-END -->";

export const COURSEWARE_REVIEW_FILE = () => path.join(process.cwd(), "data", "courseware-review.md");

export async function writeDataReview(file = path.join(process.cwd(), "DATA_REVIEW.md")) {
  // section B quotes course files: keep it out of the (public) repository
  const cwFile = COURSEWARE_REVIEW_FILE();
  fs.mkdirSync(path.dirname(cwFile), { recursive: true });
  fs.writeFileSync(
    cwFile,
    `# DATA_REVIEW — courseware cross-check (local only, git-ignored)\n\n_Generated ${new Date().toISOString()}._\n\n${buildCoursewareSection()}`,
  );
  const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : `# DATA_REVIEW\n\n${START}\n${END}\n`;
  // no timestamp here: the tracked file only changes when the findings change
  const auto = `${START}\n_Generated by \`npm run review\` / \`npm run ingest\` / \`npm test\`._\n\n${buildAutoSection()}\n${END}`;
  const next = current.includes(START)
    ? current.slice(0, current.indexOf(START)) + auto + current.slice(current.indexOf(END) + END.length)
    : `${current}\n\n${auto}\n`;
  fs.writeFileSync(file, next);
}
