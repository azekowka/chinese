import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { strokeDataChars } from "@/data/strokeChars";
import { WRITING_CHARS, BONUS_CHARS } from "@/data/writingChars";

const dataDir = path.join(process.cwd(), "node_modules", "hanzi-writer-data");
const load = (ch: string) => JSON.parse(fs.readFileSync(path.join(dataDir, `${ch}.json`), "utf8")) as { strokes: string[] };

describe("QA 3 — hanzi-writer stroke data is bundled", () => {
  it("every character in the data has stroke data", () => {
    const missing = strokeDataChars().filter((ch) => !fs.existsSync(path.join(dataDir, `${ch}.json`)));
    expect(missing).toEqual([]);
  });
  it("the 20 must-write characters are all there", () => {
    expect(WRITING_CHARS.map((c) => c.char).join("")).toBe("一二三十人口个上下大小女也不中日天月水书");
  });
  for (const c of WRITING_CHARS) {
    it(`${c.char} has ${c.strokes} strokes (6.1)`, () => {
      expect(load(c.char).strokes.length).toBe(c.strokes);
    });
  }
  it("bonus characters have stroke data", () => {
    for (const c of BONUS_CHARS) expect(load(c.char).strokes.length).toBeGreaterThan(0);
  });
});
