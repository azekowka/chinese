/**
 * "Fix the error" distractors: 3 plausible WRONG corrections generated from the
 * tokens of the correct sentence (prompt 6.7). Deterministic per item.
 */
import { WORDS } from "@/data/dictionary";
import { BUILD_ITEMS, type FixItem } from "@/data/drills";
import { isHan } from "./pinyin";
import { seeded, shuffle } from "./random";

const SWAPS: [string, string][] = [
  ["两", "二"],
  ["没", "不"],
  ["还是", "和"],
  ["很", "是"],
  ["也不", "不也"],
];

const TIME_WORDS = new Set([
  "今天", "明天", "昨天", "现在", "上午", "下午", "晚上", "周末", "今年", "星期四", "星期五", "星期六", "星期日", "星期天", "星期一",
]);

const norm = (s: string) => Array.from(s).filter(isHan).join("");

/** Generated variants judged possibly acceptable Chinese → never offered as "wrong". */
const NOT_WRONG = new Set(["一杯水给我", "你忙没忙", "在我学校工作", "看书我常常", "学生他们都是", "我弟弟没有", "我看明天电影", "我妹妹有两个", "我电影明天看"]);

/**
 * Only these tokens may be moved to the front of a sentence: moving a noun,
 * pronoun, time word or 有/没有 to the front can create a valid topic sentence
 * (e.g. 电影我明天看), which must not be offered as "wrong".
 */
const FRONT_OK = new Set(["都", "很", "也", "常常", "了", "的", "是", "姓", "不", "没", "还是", "忙", "见"]);

const NUM = new Set(Array.from("零一二三四五六七八九十两几"));
const AFTER_NUM = new Set(Array.from("月号点岁口个杯瓶"));

const ACCEPTED = new Set(BUILD_ITEMS.flatMap((b) => b.orders.map((o) => o.join(""))));

const TOKEN_WORDS = new Set<string>([
  ...BUILD_ITEMS.flatMap((b) => b.orders[0]).filter((t) => t.length <= 3),
  ...[...WORDS.keys()].filter((w) => w.length <= 2),
]);

/** Small tokens: builder tiles / words of ≤ 2 chars, X们, number + 月/号/点/measure. */
export function smallTokens(text: string): string[] {
  const chars = Array.from(text);
  const raw: string[] = [];
  for (let i = 0; i < chars.length; ) {
    let len = 1;
    for (let l = 3; l >= 2; l--) {
      if (TOKEN_WORDS.has(chars.slice(i, i + l).join(""))) {
        len = l;
        break;
      }
    }
    raw.push(chars.slice(i, i + len).join(""));
    i += len;
  }
  const out: string[] = [];
  for (const t of raw) {
    const prev = out[out.length - 1];
    if (prev && t === "们" && /^[我你他她]$/.test(prev)) out[out.length - 1] = prev + t;
    else if (prev && Array.from(prev).every((c) => NUM.has(c)) && (NUM.has(t) || AFTER_NUM.has(t))) out[out.length - 1] = prev + t;
    else out.push(t);
  }
  return out;
}

export function fixDistractors(item: FixItem): string[] {
  const rnd = seeded(item.id);
  const punct = item.correct.match(/[。?!]$/u)?.[0] ?? "";
  const toks = smallTokens(item.correct.replace(/[。?!]$/u, ""));
  const correctN = norm(item.correct);
  const wrongN = norm(item.wrong);
  const seen = new Set<string>([correctN, wrongN]);
  const subs: string[] = [];
  const swaps: string[] = [];
  const moves: string[] = [];
  const add = (bucket: string[], arr: string[], movedTok?: string, movedTo?: number) => {
    const s = arr.join("");
    const n = norm(s);
    if (seen.has(n) || ACCEPTED.has(n) || NOT_WRONG.has(n)) return;
    // moving a time word to the very front is usually still correct → skip
    if (movedTok && TIME_WORDS.has(movedTok) && movedTo === 0) return;
    if (movedTok !== undefined && arr[0] !== toks[0] && !FRONT_OK.has(arr[0])) return;
    seen.add(n);
    bucket.push(s + punct);
  };
  // substitutions on the correct sentence
  const base = toks.join("");
  for (const [a, b] of SWAPS) {
    if (base.includes(a)) add(subs, [base.replace(a, b)]);
    else if (base.includes(b) && b.length > 1) add(subs, [base.replace(b, a)]);
  }
  // adjacent swaps
  for (let i = 0; i + 1 < toks.length; i++) {
    const t = [...toks];
    [t[i], t[i + 1]] = [t[i + 1], t[i]];
    add(swaps, t, t[i], i);
  }
  // moves of one token
  for (let i = 0; i < toks.length; i++) {
    for (let j = 0; j < toks.length; j++) {
      if (Math.abs(i - j) <= 1) continue;
      const t = [...toks];
      const [x] = t.splice(i, 1);
      t.splice(j, 0, x);
      add(moves, t, x, j);
    }
  }
  let pool = [...shuffle(subs, rnd), ...shuffle(swaps, rnd), ...shuffle(moves, rnd)];
  if (pool.length < 3) {
    // short sentence: fall back to single characters
    const chars = Array.from(item.correct.replace(/[。?!]$/u, ""));
    const extra: string[] = [];
    for (let i = 0; i + 1 < chars.length; i++) {
      const t = [...chars];
      [t[i], t[i + 1]] = [t[i + 1], t[i]];
      add(extra, t); // char-level: no front check (garbled, clearly wrong)
    }
    pool = [...pool, ...shuffle(extra, rnd)];
  }
  return pool.slice(0, 3);
}
