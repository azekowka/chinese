/** Pinyin utilities: tone-number input, tone marks, alignment with hanzi. */

const MARKS: Record<string, string[]> = {
  a: ["a", "ā", "á", "ǎ", "à"],
  e: ["e", "ē", "é", "ě", "è"],
  i: ["i", "ī", "í", "ǐ", "ì"],
  o: ["o", "ō", "ó", "ǒ", "ò"],
  u: ["u", "ū", "ú", "ǔ", "ù"],
  ü: ["ü", "ǖ", "ǘ", "ǚ", "ǜ"],
};

const MARKED_TO_BASE: Record<string, { base: string; tone: number }> = {};
for (const [base, arr] of Object.entries(MARKS)) {
  arr.forEach((m, tone) => {
    if (tone > 0) MARKED_TO_BASE[m] = { base, tone };
  });
}

export const VOWELS = ["a", "e", "i", "o", "u", "ü"];

/**
 * Index of the vowel that takes the tone mark, by the course rule:
 * (1) a if present → (2) otherwise o or e → (3) iu/ui: the second vowel → (4) the only vowel.
 */
export function markIndex(letters: string): number {
  const s = letters.toLowerCase();
  const a = s.indexOf("a");
  if (a >= 0) return a;
  const o = s.indexOf("o");
  if (o >= 0) return o;
  const e = s.indexOf("e");
  if (e >= 0) return e;
  const iu = s.indexOf("iu");
  if (iu >= 0) return iu + 1;
  const ui = s.indexOf("ui");
  if (ui >= 0) return ui + 1;
  for (let i = s.length - 1; i >= 0; i--) if (VOWELS.includes(s[i])) return i;
  return -1;
}

/** Put tone `tone` (0–4; 0/5 = neutral) on a bare syllable such as "liu". */
export function applyTone(syllable: string, tone: number): string {
  const s = syllable.toLowerCase().replace(/u:/g, "ü").replace(/v/g, "ü");
  if (tone < 1 || tone > 4) return s;
  const idx = markIndex(s);
  if (idx < 0) return s;
  const ch = s[idx];
  return s.slice(0, idx) + MARKS[ch][tone] + s.slice(idx + 1);
}

/**
 * Convert typed tone-number pinyin to tone marks: "ni3 hao3" → "nǐ hǎo",
 * "ma5"/"ma" → "ma", "nv3"/"nu:3" → "nǚ". Already-marked text passes through.
 */
export function numbersToMarks(input: string): string {
  const s = input.toLowerCase().normalize("NFC").replace(/u:/g, "ü").replace(/v/g, "ü");
  return s.replace(/([a-zü]+)([0-5])?/g, (_m, syl: string, tone?: string) => applyTone(syl, tone ? Number(tone) : 0));
}

/** Compare form: lowercase NFC, no spaces / apostrophes / punctuation. */
export function normalizePinyin(s: string): string {
  return s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s'’`·.,!?;:，。！？、—\-–()/"“”]/g, "");
}

export function pinyinEquals(typed: string, expected: string): boolean {
  return normalizePinyin(numbersToMarks(typed)) === normalizePinyin(expected);
}

/** Tone of a single syllable: 1–4, or 0 for neutral. */
export function toneOf(syllable: string): number {
  for (const ch of syllable.normalize("NFC")) {
    const m = MARKED_TO_BASE[ch];
    if (m) return m.tone;
  }
  return 0;
}

export function stripTones(s: string): string {
  return Array.from(s.normalize("NFC"))
    .map((ch) => MARKED_TO_BASE[ch]?.base ?? ch)
    .join("");
}

export const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\u3007]/u;
export const CJK_RE_G = /[\u3400-\u4dbf\u4e00-\u9fff\u3007]/gu;
export function isHan(ch: string): boolean {
  return CJK_RE.test(ch);
}
export function hanOnly(s: string): string {
  return (s.match(CJK_RE_G) ?? []).join("");
}

/** Pinyin syllables of a (possibly punctuated) pinyin string. */
export function syllables(pinyin: string): string[] {
  return pinyin
    .normalize("NFC")
    .replace(/[.,!?;:，。！？、—–()/"“”…]/g, " ")
    .split(/[\s']+/)
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
}

export interface Unit {
  h: string; // hanzi (one char, or char + 儿 for erhua)
  p: string; // pinyin syllable
}

const ER_FULL = new Set(["ér", "èr", "er", "ěr", "ēr"]);

/**
 * Align hanzi with pinyin syllable-by-syllable. Handles 儿化 (点儿 = diǎnr).
 * Returns null when the counts do not line up.
 */
export function align(hanzi: string, pinyin: string): Unit[] | null {
  const chars = Array.from(hanOnly(hanzi));
  const syl = syllables(pinyin);
  const out: Unit[] = [];
  let j = 0;
  for (let i = 0; i < chars.length; i++) {
    const s = syl[j];
    if (s === undefined) return null;
    const next = chars[i + 1];
    if (next === "儿" && s.length > 1 && s.endsWith("r") && !ER_FULL.has(s)) {
      out.push({ h: chars[i] + "儿", p: s });
      i++;
    } else {
      out.push({ h: chars[i], p: s });
    }
    j++;
  }
  if (j !== syl.length) return null;
  return out;
}
