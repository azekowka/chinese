import { describe, expect, it } from "vitest";
import { numbersToMarks, pinyinEquals, align } from "@/lib/pinyin";
import { pinyinFor, PINYIN_ALIGN_FAILURES } from "@/data/dictionary";
import { runAssembledChecks, runPinyinChecks, writeDataReview } from "@/qa/review";

describe("pinyin helpers", () => {
  it("tone numbers → marks", () => {
    expect(numbersToMarks("ni3 hao3")).toBe("nǐ hǎo");
    expect(numbersToMarks("lv4 shi1")).toBe("lǜ shī");
    expect(numbersToMarks("xiu1")).toBe("xiū");
    expect(numbersToMarks("gui4")).toBe("guì");
    expect(numbersToMarks("ming2 zi")).toBe("míng zi");
  });
  it("typed answer comparison", () => {
    expect(pinyinEquals("ni3 hao3", "nǐ hǎo")).toBe(true);
    expect(pinyinEquals("ni3hao3", "nǐ hǎo")).toBe(true);
    expect(pinyinEquals("ni2 hao3", "nǐ hǎo")).toBe(false);
  });
  it("aligns 儿化", () => expect(align("玩儿", "wánr")).not.toBeNull());
});

describe("assembled pinyin uses the course conventions", () => {
  it.each([
    ["不忙", "bù máng"],
    ["你忙不忙", "nǐ máng bu máng"],
    ["一个学生", "yí ge xué sheng"],
    ["玩儿", "wánr"],
    ["不是", "bú shì"],
  ])("%s → %s", (zh, py) => expect(pinyinFor(zh)).toBe(py));
  it("no alignment failures in the data", () => expect(PINYIN_ALIGN_FAILURES).toEqual([]));
});

describe("QA 5 — pinyin-pro cross-check (reported, never fails for expected differences)", () => {
  it("runs and writes DATA_REVIEW.md", async () => {
    const checks = runPinyinChecks();
    expect(checks.length).toBeGreaterThan(300);
    const assembled = runAssembledChecks();
    expect(assembled.length).toBeGreaterThan(0);
    await writeDataReview();
  });
});

import { PLACEMENT_ITEMS } from "@/data/pinyin";
import { placementByRule } from "@/lib/questions";
describe("tone-mark placement rule reproduces the data", () => {
  it.each(PLACEMENT_ITEMS.map((p) => [p.letters, p.tone, p.answer]))("%s %s → %s", (l, t, a) =>
    expect(placementByRule(l as string, t as number)).toBe(a),
  );
});
