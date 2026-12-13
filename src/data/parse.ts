/**
 * Helpers that parse the pipe-delimited tables copied verbatim from the
 * teacher's final-review sheets (prompt Section 6). The tables are kept as raw
 * strings so the Chinese is never retyped.
 */
export function rows(table: string): string[][] {
  return table
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .map((l) => l.split("|").map((c) => c.trim()));
}

/** "a,b,c" → ["a","b","c"] (options lists; first = correct). */
export function commaList(s: string): string[] {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

export type Lesson = 1 | 2 | 3 | 4 | 5;
