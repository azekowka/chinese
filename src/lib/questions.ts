/**
 * One serialisable Question model for every drill (so misses can be stored in
 * the Mistakes deck and replayed), plus builders from the Section 6 data.
 */
import { FILL_ITEMS, FIX_ITEMS, BUILD_ITEMS, type FillItem, type FixItem, type BuildItem } from "@/data/drills";
import { LISTENING_ITEMS, DIALOGUES, type ListeningItem } from "@/data/listening";
import { PASSAGES, SIGNS } from "@/data/reading";
import { LIUSHU } from "@/data/strokes";
import { TRAPS } from "@/data/traps";
import {
  PLACEMENT_ITEMS,
  YIBU_ITEMS,
  SANDHI_ITEMS,
  NO_INITIAL_SPELLING,
  MINIMAL_PAIR_SETS,
  TONE_MARK_RULE,
  YI_RULES,
  BU_RULES,
  SANDHI_NOTES,
} from "@/data/pinyin";
import { ALL_REC_CHARS } from "@/data/recognitionChars";
import { ALL_WRITING, WRITING_CHARS } from "@/data/writingChars";
import { VOCAB_DECKS } from "@/data/vocab";
import { APP_TRANSLATIONS } from "@/data/translations";
import { pinyinFor } from "@/data/dictionary";
import type { Lesson } from "@/data/parse";
import { fixDistractors } from "./fixDistractors";
import { align, applyTone, markIndex, toneOf, VOWELS } from "./pinyin";
import { pick, randInt, sample, shuffle } from "./random";
import {
  ageZh,
  clockZh,
  dateZh,
  familyZh,
  numberZh,
  quantityZh,
  weekdayZh,
  WEEKDAYS_EN,
  DRINKS,
  pad2,
  type PartOfDay,
} from "./numbers";

export interface Explain {
  rule?: string;
  zh?: string;
  pinyin?: string;
  en?: string;
}

interface Base {
  id: string;
  module: string;
  lesson?: Lesson | null;
  /** Chinese text used by the 📖 Source button. */
  source?: string;
  explain: Explain;
}

export interface AudioSpec {
  /** teacher recording from the courseware (used instead of TTS when present) */
  url?: string;
  text?: string;
  lines?: { speaker: "A" | "B"; zh: string }[];
}

export interface MCQ extends Base {
  kind: "mcq";
  prompt: string;
  promptZh?: string;
  passage?: string; // reading passage shown above the question
  audio?: AudioSpec;
  options: string[];
  answer: string;
  optionsZh?: boolean;
}

export interface TypeIn extends Base {
  kind: "type";
  prompt: string;
  promptZh?: string;
  audio?: AudioSpec;
  mode: "digits" | "pinyin" | "time";
  answers: string[];
}

export interface Build extends Base {
  kind: "build";
  prompt: string;
  orders: string[][];
}

export interface Reveal extends Base {
  kind: "reveal";
  prompt: string;
  reveal: string;
  revealSub?: string;
}

export interface Write extends Base {
  kind: "write";
  char: string;
  pinyin: string;
  meaning: string;
  mode: "recall" | "paper";
}

export type Question = MCQ | TypeIn | Build | Reveal | Write;

const tr = (zh: string) => APP_TRANSLATIONS[zh];

// ---------------- grammar ----------------

export function completeFill(item: FillItem) {
  return item.sentence.replace("___", item.answer).replace(/\(\d+:\d+\)$/, "").trim();
}

export function fillQuestion(item: FillItem): MCQ {
  const full = completeFill(item);
  return {
    kind: "mcq",
    id: item.id,
    module: "grammar",
    lesson: item.lesson,
    prompt: "Fill in the blank",
    promptZh: item.sentence,
    options: shuffle(item.options),
    answer: item.answer,
    optionsZh: true,
    source: full,
    explain: { rule: item.rule, zh: full, pinyin: pinyinFor(full), en: tr(full) },
  };
}

export function fixQuestion(item: FixItem): MCQ {
  return {
    kind: "mcq",
    id: item.id,
    module: "grammar",
    lesson: item.lesson,
    prompt: "This sentence has an error. Pick the correct version.",
    promptZh: item.wrong,
    options: shuffle([item.correct, ...fixDistractors(item)]),
    answer: item.correct,
    optionsZh: true,
    source: item.correct,
    explain: { rule: item.rule, zh: item.correct, pinyin: pinyinFor(item.correct), en: tr(item.correct) },
  };
}

export function buildQuestion(item: BuildItem): Build {
  const zh = item.orders[0].join("");
  return {
    kind: "build",
    id: item.id,
    module: "grammar",
    lesson: item.lesson,
    prompt: item.english,
    orders: item.orders,
    source: zh,
    explain: {
      zh,
      pinyin: pinyinFor(zh),
      en: item.english,
      rule: item.orders.length > 1 ? `Also accepted: ${item.orders.slice(1).map((o) => o.join("")).join(" / ")}` : undefined,
    },
  };
}

export const ALL_FILL = () => FILL_ITEMS.map(fillQuestion);
export const ALL_FIX = () => FIX_ITEMS.map(fixQuestion);
export const ALL_BUILD = () => BUILD_ITEMS.map(buildQuestion);

// ---------------- listening ----------------

export function listeningQuestion(item: ListeningItem): MCQ {
  return {
    kind: "mcq",
    id: item.id,
    module: "listening",
    lesson: item.lesson,
    prompt: item.question,
    audio: { text: item.zh },
    options: shuffle(item.options),
    answer: item.answer,
    source: item.zh,
    explain: { zh: item.zh, pinyin: pinyinFor(item.zh), en: tr(item.zh) },
  };
}

export function dialogueQuestions(): MCQ[] {
  return DIALOGUES.flatMap((d) =>
    d.questions.map((q, i) => ({
      kind: "mcq" as const,
      id: `${d.id}-q${i + 1}`,
      module: "listening",
      lesson: d.lesson,
      prompt: `Dialogue ${d.id}: ${q.question}`,
      audio: { lines: d.lines },
      options: shuffle(q.options),
      answer: q.answer,
      source: d.lines[0].zh,
      explain: {
        zh: d.lines.map((l) => `${l.speaker}: ${l.zh}`).join("\n"),
        pinyin: d.lines.map((l) => `${l.speaker}: ${pinyinFor(l.zh)}`).join("\n"),
        en: d.lines.map((l) => `${l.speaker}: ${tr(l.zh) ?? ""}`).join("\n"),
      },
    })),
  );
}

export const ALL_LISTENING_FIXED = () => [...LISTENING_ITEMS.map(listeningQuestion), ...dialogueQuestions()];

// ---- generated (6.9) ----

let genCounter = 0;
const gid = (kind: string) => `gen-${kind}-${Date.now().toString(36)}-${genCounter++}`;

export type GenKind = "number" | "clock" | "date" | "weekday" | "age" | "family" | "quantity";
export const GEN_KINDS: { kind: GenKind; label: string }[] = [
  { kind: "number", label: "Numbers 0–99 (+100, 200)" },
  { kind: "clock", label: "Clock times" },
  { kind: "date", label: "Dates" },
  { kind: "weekday", label: "Weekdays" },
  { kind: "age", label: "Ages (岁)" },
  { kind: "family", label: "Family counts (口人)" },
  { kind: "quantity", label: "Quantities (杯 / 瓶)" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function uniqueOptions(correct: string, gen: () => string, n = 4): string[] {
  const set = new Set([correct]);
  let guard = 0;
  while (set.size < n && guard++ < 200) set.add(gen());
  return shuffle([...set]);
}

function clockLabel(h: number, m: number, part?: PartOfDay) {
  const suffix = part ? (part === "上午" ? " am" : " pm") : "";
  return `${h}:${pad2(m)}${suffix}`;
}

export function generated(kind: GenKind): Question {
  const tip = "Write numbers as digits.";
  switch (kind) {
    case "number": {
      const r = Math.random();
      const n = r < 0.06 ? 100 : r < 0.12 ? 200 : randInt(0, 99);
      const s = numberZh(n, { twoHundred: Math.random() < 0.5 ? "二百" : "两百" });
      return {
        kind: "type",
        id: gid("number"),
        module: "listening-gen",
        mode: "digits",
        prompt: "Type the number you hear (digits).",
        audio: { text: s.zh },
        answers: [String(n)],
        explain: { zh: s.zh, pinyin: s.pinyin, en: String(n), rule: "11–19 = 十 + ones; 20–99 = tens + 十 (+ ones); 200 = 二百 or 两百." },
      };
    }
    case "clock": {
      const m = pick([0, 0, 5, 15, 30, 30, 45, randInt(10, 59), randInt(1, 9)]);
      const usePart = Math.random() < 0.5;
      let h = randInt(1, 12);
      let part: PartOfDay | undefined;
      if (usePart) {
        part = pick<PartOfDay>(["上午", "下午", "晚上"]);
        h = part === "上午" ? randInt(7, 11) : part === "下午" ? randInt(1, 5) : randInt(6, 11);
      }
      const s = clockZh(h, m, part);
      const label = clockLabel(h, m, part);
      const rule = "两点 for 2:00; 零 before a single-digit minute; 一刻 = :15, 半 = :30, 三刻 = :45.";
      if (!part && Math.random() < 0.5) {
        return {
          kind: "type",
          id: gid("clock"),
          module: "listening-gen",
          mode: "time",
          prompt: "Type the time you hear (H:MM).",
          audio: { text: s.zh },
          answers: [label],
          explain: { zh: s.zh, pinyin: s.pinyin, en: label, rule },
        };
      }
      const confusions = () => {
        const c = pick([
          () => clockLabel(h, m === 15 ? 45 : m === 45 ? 15 : (m + 15) % 60, part),
          () => clockLabel(h === 12 ? 2 : h === 2 ? 12 : (h % 12) + 1, m, part),
          () => clockLabel(h, m === 30 ? 0 : 30, part),
          () => clockLabel(h, m, part === "上午" ? "晚上" : part ? "上午" : undefined),
          () => clockLabel(h === 1 ? 7 : h === 7 ? 1 : h === 4 ? 10 : h === 10 ? 4 : randInt(1, 12), m, part),
        ]);
        return c();
      };
      return {
        kind: "mcq",
        id: gid("clock"),
        module: "listening-gen",
        prompt: "What time do you hear?",
        audio: { text: s.zh },
        options: uniqueOptions(label, confusions),
        answer: label,
        explain: { zh: s.zh, pinyin: s.pinyin, en: label, rule: part ? `${rule} Part of day comes first (上午 am, 下午 afternoon, 晚上 evening).` : rule },
      };
    }
    case "date": {
      const mo = randInt(1, 12);
      const d = randInt(1, 31);
      const s = dateZh(mo, d);
      const label = `${MONTHS[mo - 1]} ${d}`;
      const gen = () => {
        const f = pick([
          () => `${MONTHS[(d <= 12 ? d : randInt(1, 12)) - 1]} ${mo}`,
          () => `${MONTHS[(mo === 2 ? 12 : mo === 12 ? 2 : randInt(1, 12)) - 1]} ${d}`,
          () => `${MONTHS[mo - 1]} ${d > 10 ? d - 10 : d + 10}`,
          () => `${MONTHS[mo - 1]} ${randInt(1, 31)}`,
        ]);
        return f();
      };
      return {
        kind: "mcq",
        id: gid("date"),
        module: "listening-gen",
        prompt: "Which date do you hear?",
        audio: { text: s.zh },
        options: uniqueOptions(label, gen),
        answer: label,
        explain: { zh: s.zh, pinyin: s.pinyin, en: label, rule: "Month first, then day (号 in speech, 日 in writing)." },
      };
    }
    case "weekday": {
      const wd = randInt(1, 7);
      const s = weekdayZh(wd, Math.random() < 0.5 ? "日" : "天");
      const label = WEEKDAYS_EN[wd - 1];
      return {
        kind: "mcq",
        id: gid("weekday"),
        module: "listening-gen",
        prompt: "Which day do you hear?",
        audio: { text: s.zh },
        options: uniqueOptions(label, () => pick(WEEKDAYS_EN)),
        answer: label,
        explain: { zh: s.zh, pinyin: s.pinyin, en: label, rule: "星期一–六 = Mon–Sat; 星期日 and 星期天 = Sunday." },
      };
    }
    case "age": {
      const n = pick([2, randInt(3, 12), randInt(13, 30), randInt(18, 25), randInt(30, 99)]);
      const s = ageZh(n);
      return {
        kind: "type",
        id: gid("age"),
        module: "listening-gen",
        mode: "digits",
        prompt: "How old? Type the age (digits).",
        audio: { text: s.zh },
        answers: [String(n)],
        explain: { zh: s.zh, pinyin: s.pinyin, en: `${n} years old`, rule: "N + 岁 (2 years old = 两岁)." },
      };
    }
    case "family": {
      const n = randInt(2, 9);
      const s = familyZh(n);
      return {
        kind: "type",
        id: gid("family"),
        module: "listening-gen",
        mode: "digits",
        prompt: "How many people in the family? (digits)",
        audio: { text: `我家有${s.zh}。` },
        answers: [String(n)],
        explain: { zh: `我家有${s.zh}。`, pinyin: `wǒ jiā yǒu ${s.pinyin}.`, en: `There are ${n} people in my family.`, rule: "口 counts family members; 2 = 两口人." },
      };
    }
    case "quantity": {
      const noun = pick(Object.keys(DRINKS));
      const info = DRINKS[noun];
      const measure = pick(info.measures);
      const n = pick([1, 2, 2, randInt(3, 10), 12]);
      const s = quantityZh(n, measure, noun);
      const unit = (m: string, k: number) => (m === "杯" ? (k === 1 ? "glass" : "glasses") : k === 1 ? "bottle" : "bottles");
      const label = (k: number, m: string, nn: string) => `${k} ${unit(m, k)} of ${DRINKS[nn].en}`;
      const correct = label(n, measure, noun);
      const gen = () => {
        const nn = Math.random() < 0.5 ? noun : pick(Object.keys(DRINKS));
        const mm = pick(DRINKS[nn].measures);
        const k = Math.random() < 0.6 ? pick([n, n === 2 ? 12 : 2, n + 1, Math.max(1, n - 1), 10]) : randInt(1, 12);
        return label(k, mm, nn);
      };
      return {
        kind: "mcq",
        id: gid("quantity"),
        module: "listening-gen",
        prompt: "What quantity do you hear?",
        audio: { text: s.zh },
        options: uniqueOptions(correct, gen),
        answer: correct,
        explain: { zh: s.zh, pinyin: s.pinyin, en: correct, rule: "两 before a measure word (两杯); 12 stays 十二 (十二杯)." },
      };
    }
  }
  void tip;
}

export function minimalPairQuestion(): MCQ {
  const set = pick(MINIMAL_PAIR_SETS);
  const target = pick(set);
  return {
    kind: "mcq",
    id: gid("minpair"),
    module: "listening-gen",
    prompt: "Which one did you hear?",
    audio: { text: target.char },
    options: shuffle(set.map((s) => `${s.char} ${s.pinyin}`)),
    answer: `${target.char} ${target.pinyin}`,
    optionsZh: true,
    explain: { zh: target.char, pinyin: target.pinyin },
  };
}

// ---------------- pinyin ----------------

export function placementQuestions(): MCQ[] {
  return PLACEMENT_ITEMS.map((it, i) => {
    const letters = it.letters;
    const opts = new Set<string>();
    Array.from(letters).forEach((ch, idx) => {
      if (VOWELS.includes(ch)) {
        const marked = Array.from(letters);
        marked[idx] = applyTone(ch, it.tone);
        opts.add(marked.join(""));
      }
    });
    opts.add(it.answer);
    // only one vowel (ni, shu, nü): the mark position is fixed, so ask for the right tone instead
    const single = opts.size < 2;
    if (single) for (const t of [1, 2, 3, 4]) opts.add(placementByRule(letters, t));
    return {
      kind: "mcq",
      id: `place-${i + 1}`,
      module: "pinyin",
      lesson: null,
      prompt: single ? `Write "${letters}" with tone ${it.tone}` : `Where does the tone mark go? "${letters}", tone ${it.tone}`,
      options: shuffle([...opts]),
      answer: it.answer,
      explain: { rule: TONE_MARK_RULE, pinyin: it.answer },
    } satisfies MCQ;
  });
}

/** Sanity helper used by tests: the placement rule reproduces the data answers. */
export function placementByRule(letters: string, tone: number) {
  const i = markIndex(letters);
  return Array.from(letters)
    .map((c, k) => (k === i ? applyTone(c, tone) : c))
    .join("");
}

export function yibuQuestions(): MCQ[] {
  return YIBU_ITEMS.map((it, i) => {
    const target = it.phrase.includes("一") ? "一" : "不";
    const units = align(it.phrase, it.answer) ?? [];
    const unit = units.find((u) => u.h === target);
    const options = target === "一" ? ["yī", "yí", "yì"] : ["bù", "bú", "bu"];
    return {
      kind: "mcq",
      id: `yibu-${i + 1}`,
      module: "pinyin",
      lesson: null,
      prompt: `How is ${target} read in this phrase?`,
      promptZh: it.phrase,
      options,
      answer: unit?.p ?? options[0],
      explain: { zh: it.phrase, pinyin: it.answer, rule: (target === "一" ? YI_RULES : BU_RULES).join(" · ") },
    } satisfies MCQ;
  });
}

export function sandhiQuestions(): MCQ[] {
  return SANDHI_ITEMS.map((it, i) => {
    const [a, b] = it.written.split(" ");
    const alt1 = `${a} ${applyTone(b.normalize("NFD").replace(/[̀-ͯ]/g, ""), 2)}`;
    const alt2 = `${it.spoken.split(" ")[0]} ${applyTone(b.normalize("NFD").replace(/[̀-ͯ]/g, ""), 2)}`;
    return {
      kind: "mcq",
      id: `sandhi-${i + 1}`,
      module: "pinyin",
      lesson: null,
      prompt: "How is it SPOKEN? (3 + 3 sandhi)",
      promptZh: it.phrase,
      options: shuffle([...new Set([it.spoken, it.written, alt1, alt2])]),
      answer: it.spoken,
      explain: { zh: it.phrase, pinyin: `written ${it.written} · spoken ${it.spoken}`, rule: SANDHI_NOTES[0] },
    } satisfies MCQ;
  });
}

export function typePinyinPool(): TypeIn[] {
  const chars = ALL_WRITING.map((c) => ({ zh: c.char, py: c.pinyin, en: c.meaning, lesson: null as Lesson | null }));
  const words = VOCAB_DECKS.filter((d) => d.lesson).flatMap((d) =>
    d.items.map((v) => ({ zh: v.word, py: v.pinyin, en: v.meaning, lesson: d.lesson })),
  );
  return [...chars, ...words].map((x) => ({
    kind: "type",
    id: `typepy-${x.zh}`,
    module: "pinyin",
    lesson: x.lesson,
    mode: "pinyin",
    prompt: `Type the pinyin with tone numbers (e.g. ni3 hao3). Meaning: ${x.en}`,
    promptZh: x.zh,
    answers: x.py.split("/").map((s) => s.trim()),
    source: x.zh,
    explain: { zh: x.zh, pinyin: x.py, en: x.en, rule: "Neutral = 5 or no number; v or u: = ü." },
  }));
}

export function toneIdQuestions(): MCQ[] {
  return ALL_REC_CHARS.filter((c) => !c.pinyin.includes("/") && toneOf(c.pinyin) > 0 && c.char !== "一" && c.char !== "不")
    .filter((c, i, arr) => arr.findIndex((x) => x.char === c.char) === i)
    .map((c) => ({
      kind: "mcq",
      id: `toneid-${c.char}`,
      module: "pinyin",
      lesson: null,
      prompt: "Which tone do you hear?",
      audio: { text: c.char },
      options: ["1", "2", "3", "4"],
      answer: String(toneOf(c.pinyin)),
      explain: { zh: c.char, pinyin: c.pinyin, en: c.meaning },
    }));
}

export function spellingQuestions(): MCQ[] {
  const out: MCQ[] = [];
  const spellings = NO_INITIAL_SPELLING.map(([, w]) => w);
  NO_INITIAL_SPELLING.forEach(([fin, written], i) => {
    const distract = sample(
      [...new Set([fin, fin.replace("ü", "u"), ...spellings.filter((s) => s !== written && s[0] === written[0])])].filter((s) => s !== written),
      3,
    );
    out.push({
      kind: "mcq",
      id: `spell-yw-${i + 1}`,
      module: "pinyin",
      lesson: null,
      prompt: `With no initial, the final "${fin}" is written…`,
      options: shuffle([written, ...distract]),
      answer: written,
      explain: { rule: "Spelling with no initial: i→yi, u→wu, ü→yu (and ia→ya, uo→wo, üe→yue …)." },
    });
  });
  const fixed: [string, string, string[], string][] = [
    ["l + iou, tone 4 (六)", "liù", ["liòu", "lìu", "lioù"], "iou → iu after an initial (六 liù)."],
    ["g + uei, tone 4 (贵)", "guì", ["guèi", "gùi", "gueì"], "uei → ui after an initial (贵 guì)."],
    ["sh + uen, tone 4 (顺)", "shùn", ["shuèn", "shǜn", "shuèn"], "uen → un after an initial (顺 shùn)."],
    ["j + ü, tone 3 (举)", "jǔ", ["jǚ", "jiǔ", "zhǔ"], "After j, q, x, write u but keep the ü sound."],
    ["q + ü, tone 4 (去)", "qù", ["qǜ", "qiù", "cù"], "After j, q, x, write u but keep the ü sound."],
    ["x + üe, tone 2 (学)", "xué", ["xüé", "xié", "shué"], "After j, q, x, write u but keep the ü sound."],
    ["j + ün, tone 1 (军)", "jūn", ["jǖn", "jīn", "zhūn"], "After j, q, x, write u but keep the ü sound."],
    ["n + ü, tone 3 (女)", "nǚ", ["nǔ", "niǔ", "nuǐ"], "After n and l, keep the dots (女 nǚ)."],
    ["l + ü, tone 4 (绿, green)", "lǜ", ["lù", "liù", "lüè"], "After n and l, keep the dots: 路 lù vs 绿 lǜ."],
  ];
  fixed.forEach(([q, a, d, rule], i) =>
    out.push({
      kind: "mcq",
      id: `spell-rule-${i + 1}`,
      module: "pinyin",
      lesson: null,
      prompt: `Write it correctly: ${q}`,
      options: shuffle([...new Set([a, ...d])]),
      answer: a,
      explain: { rule },
    }),
  );
  return out;
}

// ---------------- reading ----------------

export function passageQuestions(): MCQ[] {
  return PASSAGES.flatMap((p) =>
    p.questions.map((q, i) => ({
      kind: "mcq" as const,
      id: `${p.id}-q${i + 1}`,
      module: "reading",
      lesson: p.lessons[0],
      prompt: q.question,
      passage: p.id,
      options: shuffle(q.options),
      answer: q.answer,
      source: p.text.slice(0, 12),
      explain: { zh: p.text, en: `Answer: ${q.answer}` },
    })),
  );
}

export function signQuestions(): MCQ[] {
  return SIGNS.map((s, i) => ({
    kind: "mcq",
    id: `sign-${i + 1}`,
    module: "reading",
    lesson: null,
    prompt: "What does this sign / label mean?",
    promptZh: s.word,
    options: shuffle([s.meaning, ...sample(SIGNS.filter((x) => x.word !== s.word).map((x) => x.meaning), 3)]),
    answer: s.meaning,
    source: s.word,
    explain: { zh: s.word, pinyin: pinyinFor(s.word), en: s.meaning },
  }));
}

// ---------------- characters theory / traps ----------------

export function liushuQuestions(): MCQ[] {
  return LIUSHU.flatMap((cat) =>
    cat.exampleChars.map((ch, i) => ({
      kind: "mcq" as const,
      id: `liushu-${cat.category}-${i}`,
      module: "chars",
      lesson: null,
      prompt: `${ch} is which type (六书)?`,
      promptZh: ch,
      options: shuffle([
        `${cat.category} ${cat.meaning.split(" (")[0]}`,
        ...sample(LIUSHU.filter((c) => c.category !== cat.category), 3).map((c) => `${c.category} ${c.meaning.split(" (")[0]}`),
      ]),
      answer: `${cat.category} ${cat.meaning.split(" (")[0]}`,
      explain: { rule: `${cat.category} ${cat.pinyin} — ${cat.meaning}: ${cat.examplesText}` },
    })),
  );
}

export function trapQuestions(): MCQ[] {
  return TRAPS.flatMap((t) =>
    t.examples.map((e, i) => ({
      kind: "mcq" as const,
      id: `${t.id}-${i}`,
      module: "traps",
      lesson: null,
      prompt: "Right or wrong?",
      promptZh: e.zh,
      options: ["✅ Correct", "❌ Wrong"],
      answer: e.ok ? "✅ Correct" : "❌ Wrong",
      explain: { rule: t.rule, zh: e.zh, pinyin: pinyinFor(e.zh) },
    })),
  );
}

// ---------------- writing ----------------

export function writeQuestion(char: string, mode: "recall" | "paper"): Write {
  const c = ALL_WRITING.find((w) => w.char === char)!;
  return {
    kind: "write",
    id: `write-${mode}-${char}`,
    module: "writing",
    lesson: null,
    char,
    pinyin: c.pinyin,
    meaning: c.meaning,
    mode,
    source: c.example || char,
    explain: { zh: c.example ? `${char} — ${c.example}` : char, pinyin: c.pinyin, en: c.meaning, rule: c.strokes ? `${c.strokes} strokes` : undefined },
  };
}

export const MUST_WRITE = WRITING_CHARS.map((c) => c.char);

// ---------------- helpers ----------------

/** Does an item with this lesson pass the global lesson filter? */
export function passesLessonFilter(lesson: Lesson | null | undefined, filter: string[]): boolean {
  if (!filter.length) return true;
  if (lesson == null) return true;
  return filter.includes(String(lesson));
}

export function questionChineseForPinyin(text: string) {
  return pinyinFor(text);
}
