/** Every Chinese string in Section 6, with where it is drilled. */
import { WRITING_CHARS, BONUS_CHARS } from "./writingChars";
import { ALL_REC_CHARS } from "./recognitionChars";
import { VOCAB_DECKS, NAMES } from "./vocab";
import { PATTERNS } from "./patterns";
import { FILL_ITEMS, FIX_ITEMS, BUILD_ITEMS } from "./drills";
import { LISTENING_ITEMS, DIALOGUES } from "./listening";
import { PASSAGES, SIGNS } from "./reading";
import { RADICALS } from "./radicals";
import { BASIC_STROKES, STROKE_RULES, LIUSHU, LAYOUTS } from "./strokes";
import { YIBU_ITEMS, SANDHI_ITEMS, NEUTRAL_WORDS, ERHUA } from "./pinyin";
import { TRAPS } from "./traps";
import { ORAL_QUESTIONS } from "./oral";
import { LOOKALIKE_GROUPS } from "./lookalikes";
import { hanOnly } from "@/lib/pinyin";

export interface CorpusItem {
  zh: string;
  kind: "word" | "sentence" | "char";
  where: string;
}

function sentences(s: string): string[] {
  return s
    .split(/[/／]|—/)
    .map((x) => x.trim())
    .filter((x) => hanOnly(x).length > 0);
}

export function corpusItems(): CorpusItem[] {
  const out: CorpusItem[] = [];
  const add = (zh: string, kind: CorpusItem["kind"], where: string) => out.push({ zh, kind, where });
  for (const c of [...WRITING_CHARS, ...BONUS_CHARS]) add(c.char, "char", "Writing");
  for (const c of WRITING_CHARS) add(c.example, "word", "Writing (example word)");
  for (const c of ALL_REC_CHARS) add(c.char, "char", "Flashcards (characters)");
  for (const d of VOCAB_DECKS) for (const v of d.items) add(v.word, "word", `Flashcards (${d.title})`);
  for (const n of NAMES) add(n.word, "word", "Reading (names)");
  for (const p of PATTERNS) for (const s of sentences(p.example)) add(s, "sentence", `Patterns L${p.lesson}`);
  for (const f of FILL_ITEMS) add(f.sentence.replace("___", f.answer).replace(/\(\d+:\d+\)$/, ""), "sentence", "Grammar: fill in the blank");
  for (const f of FIX_ITEMS) add(f.correct, "sentence", "Grammar: fix the error");
  for (const b of BUILD_ITEMS) add(b.orders[0].join(""), "sentence", "Grammar: sentence builder");
  for (const l of LISTENING_ITEMS) for (const s of sentences(l.zh)) add(s, "sentence", "Listening");
  for (const d of DIALOGUES) for (const l of d.lines) add(l.zh, "sentence", `Listening dialogue ${d.id}`);
  for (const p of PASSAGES) for (const s of p.text.split(/[。!?]/).filter((x) => hanOnly(x))) add(s, "sentence", `Reading ${p.id}`);
  for (const s of SIGNS) add(s.word, "word", "Reading: signs");
  for (const r of RADICALS) {
    add(r.radical, "char", "Flashcards (radicals)");
    for (const e of r.examples) add(e, "char", "Flashcards (radicals)");
  }
  // character theory (Writing → Theory: stroke names, rules, 六书 quiz, layouts)
  for (const st of BASIC_STROKES) {
    add(st.name, "word", "Writing theory (stroke names)");
    for (const e of st.examples) add(e, "char", "Writing theory (strokes)");
  }
  for (const r of STROKE_RULES) for (const e of sentences(r.example.replace(/[,，()（）]/g, "/"))) add(e, "char", "Writing theory (stroke-order rules)");
  for (const l of LIUSHU) {
    add(l.category, "word", "Writing theory (六书)");
    add(l.examplesText, "char", "Writing theory (六书)");
  }
  for (const l of LAYOUTS) for (const e of l.examples.split(/\s+/)) add(e, "char", "Writing theory (layouts)");
  for (const y of YIBU_ITEMS) add(y.phrase, "word", "Pinyin: 一/不");
  for (const s of SANDHI_ITEMS) add(s.phrase, "word", "Pinyin: 3+3 sandhi");
  for (const n of NEUTRAL_WORDS) add(n.word, "word", "Pinyin: neutral tone");
  for (const e of ERHUA) add(e.word, "word", "Pinyin: 儿化");
  for (const t of TRAPS) for (const e of t.examples) add(e.zh, "sentence", "Traps");
  for (const q of ORAL_QUESTIONS) add(q, "sentence", "Oral Q&A");
  for (const g of LOOKALIKE_GROUPS) for (const m of g.members) add(m.char, "char", "Look-alikes");
  return out.filter((c) => hanOnly(c.zh).length > 0);
}

/** One searchable string with every Chinese run in the app (for "has a drill?" checks). */
export function corpusText(): string {
  return corpusItems()
    .map((c) => hanOnly(c.zh))
    .join("|");
}

/** All distinct Han characters anywhere in Section 6 data. */
export function allDataChars(): string[] {
  const set = new Set<string>();
  for (const c of corpusItems()) for (const ch of Array.from(hanOnly(c.zh))) set.add(ch);
  // plus stroke / radical / theory tables
  return [...set];
}
