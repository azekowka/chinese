import { describe, expect, it } from "vitest";
import {
  ALL_FILL,
  ALL_FIX,
  ALL_LISTENING_FIXED,
  GEN_KINDS,
  generated,
  minimalPairQuestion,
  passageQuestions,
  placementQuestions,
  sandhiQuestions,
  signQuestions,
  spellingQuestions,
  toneIdQuestions,
  trapQuestions,
  liushuQuestions,
  yibuQuestions,
  type Question,
} from "@/lib/questions";
import { FIX_ITEMS } from "@/data/drills";
import { fixDistractors } from "@/lib/fixDistractors";

function check(q: Question) {
  if (q.kind === "mcq") {
    expect(q.options, `${q.id} answer in options`).toContain(q.answer);
    expect(new Set(q.options).size, `${q.id} options unique: ${q.options.join(" / ")}`).toBe(q.options.length);
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(q.options.length).toBeLessThanOrEqual(4);
  } else if (q.kind === "type") {
    expect(q.answers.length).toBeGreaterThan(0);
  }
}

const fixed: [string, () => Question[]][] = [
  ["fill", ALL_FILL],
  ["fix", ALL_FIX],
  ["listening", ALL_LISTENING_FIXED],
  ["placement", placementQuestions],
  ["yibu", yibuQuestions],
  ["sandhi", sandhiQuestions],
  ["tone id", toneIdQuestions],
  ["spelling", spellingQuestions],
  ["passages", passageQuestions],
  ["signs", signQuestions],
  ["六书", liushuQuestions],
  ["traps", trapQuestions],
];

describe("QA 2 — every multiple-choice answer is among unique options", () => {
  for (const [name, make] of fixed) {
    it(name, () => {
      // run several times: options are shuffled/sampled
      for (let r = 0; r < 5; r++) {
        const qs = make();
        expect(qs.length).toBeGreaterThan(0);
        qs.forEach(check);
      }
    });
  }
  for (const { kind } of GEN_KINDS) {
    it(`generated: ${kind}`, () => {
      for (let i = 0; i < 300; i++) check(generated(kind));
    });
  }
  it("minimal pairs", () => {
    for (let i = 0; i < 300; i++) check(minimalPairQuestion());
  });
  it("fix distractors never equal the correct sentence", () => {
    for (const item of FIX_ITEMS) {
      const ds = fixDistractors(item);
      expect(ds).not.toContain(item.correct);
      expect(new Set(ds).size).toBe(ds.length);
    }
  });
});
