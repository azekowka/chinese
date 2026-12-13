/** Every Han character in the data that the app may draw with hanzi-writer. */
import { allDataChars } from "./corpus";
import { BASIC_STROKES, LIUSHU, LAYOUTS, STROKE_RULES, STROKE_SEQUENCES } from "./strokes";
import { RADICALS } from "./radicals";
import { hanOnly } from "@/lib/pinyin";

export function strokeDataChars(): string[] {
  const set = new Set(allDataChars());
  const more = [
    ...BASIC_STROKES.flatMap((s) => [s.stroke, s.name, ...s.examples]),
    ...LIUSHU.flatMap((l) => [l.category, l.examplesText]),
    ...LAYOUTS.map((l) => l.examples),
    ...STROKE_RULES.map((r) => r.example),
    ...STROKE_SEQUENCES.map((s) => s.char),
    ...RADICALS.map((r) => r.radical),
  ];
  for (const m of more) for (const ch of Array.from(hanOnly(m))) set.add(ch);
  // hanOnly keeps U+3007 〇 which is a numeral sign, not a drawable character
  set.delete("〇");
  return [...set].sort();
}

/** File name used under public/hanzi/ (code point in hex, safe on every OS). */
export function hanziFile(ch: string) {
  return `${ch.codePointAt(0)!.toString(16)}.json`;
}
