"use client";
import { useMemo, useState } from "react";
import { getProgress, accuracy } from "@/lib/store";
import { ALL_FILL, ALL_FIX, ALL_BUILD, ALL_LISTENING_FIXED, generated, GEN_KINDS, yibuQuestions, placementQuestions, passageQuestions, signQuestions, trapQuestions, type Question } from "@/lib/questions";
import { pick, sample, shuffle } from "@/lib/random";
import { QuestionRunner } from "@/components/QuestionRunner";

const AREAS: { name: string; modules: string[]; make: () => Question[] }[] = [
  { name: "Grammar", modules: ["grammar"], make: () => [...ALL_FILL(), ...ALL_FIX(), ...ALL_BUILD()] },
  { name: "Listening", modules: ["listening", "listening-gen"], make: () => [...ALL_LISTENING_FIXED(), ...Array.from({ length: 6 }, () => generated(pick(GEN_KINDS).kind))] },
  { name: "Pinyin", modules: ["pinyin"], make: () => [...yibuQuestions(), ...placementQuestions()] },
  { name: "Reading", modules: ["reading"], make: () => [...passageQuestions(), ...signQuestions()] },
  { name: "Traps", modules: ["traps"], make: () => trapQuestions() },
];

function build(): { qs: Question[]; why: string } {
  const p = getProgress();
  const mistakes = sample(Object.values(p.mistakes).map((m) => m.question), 5);
  const ranked = AREAS.map((a) => ({ a, pct: accuracy(p, a.modules).pct ?? -1 })).sort((x, y) => x.pct - y.pct);
  const weakest = ranked.slice(0, 2);
  const rest = 10 - mistakes.length;
  const fresh = weakest.flatMap((w, k) => sample(w.a.make(), k === 0 ? Math.ceil(rest / 2) : Math.floor(rest / 2)));
  return {
    qs: shuffle([...mistakes, ...fresh]),
    why: `${mistakes.length} from your mistakes + ${fresh.length} from your weakest areas: ${weakest.map((w) => `${w.a.name} (${w.pct < 0 ? "not tried yet" : `${w.pct}%`})`).join(", ")}.`,
  };
}

export default function QuickPage() {
  const [seed, setSeed] = useState(0);
  const { qs, why } = useMemo(build, [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <h1 className="page">⚡ Quick 5-minute drill</h1>
      <p className="muted mb-3 text-sm">{why}</p>
      <QuestionRunner key={seed} questions={qs} />
      <button className="btn mt-3" onClick={() => setSeed((s) => s + 1)}>
        🔁 Another 10
      </button>
    </div>
  );
}
