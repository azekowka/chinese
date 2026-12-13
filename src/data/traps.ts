// 6.14 Traps (cheat sheet + "Traps" quiz)
const RAW = `
很 + adjective, never 是 + adjective | 我很忙 ✅ / 我是忙 ❌
没有, never 不有; "didn't" = 没 + verb, with no 了 | 我没有弟弟 ✅ / 昨天我没喝咖啡 ✅
两 before a measure word, 二 when counting | 两个人 ✅ / 十二 ✅ / 二个人 ❌
也 and 都 go after the subject, before the verb; 也不, not 不也 | 我也不是老师 ✅
Time and place go before the verb | 我明天在家看电影 ✅
An A-不-A question never takes 吗 | 你忙不忙? ✅ / 你忙不忙吗? ❌
还是 = "or" in questions | 你喝茶还是喝咖啡? ✅
口 counts family members | 你家有几口人? ✅
Dates go big → small; 号 in speech, 日 in writing | 九月十二号 ✅
觉: jué in 觉得, jiào in 睡觉; 乐: yuè in 音乐, lè in 可乐 | —
Chinese names: surname first | 王朋 = surname 王
了 goes right after the verb | 喝了三杯水 ✅ / 喝三杯了水 ❌
都不 = none; 不都 = not all | 他们都不是 vs 他们不都是
给 + person + thing | 给我一杯水 ✅
2 o'clock = 两点; 12 o'clock = 十二点 | 两点 ✅ / 二点 ❌
`;

export interface Trap {
  id: string;
  rule: string;
  examplesText: string;
  /** Parsed right/wrong examples for the quiz. */
  examples: { zh: string; ok: boolean }[];
}

export const TRAPS: Trap[] = RAW.split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
  .map((line, i) => {
    const bar = line.lastIndexOf(" | ");
    const rule = line.slice(0, bar).trim();
    const examplesText = line.slice(bar + 3).trim();
    const examples = examplesText
      .split(" / ")
      .map((e) => e.trim())
      .filter((e) => e.endsWith("✅") || e.endsWith("❌"))
      .map((e) => ({ zh: e.replace(/\s*[✅❌]$/u, "").trim(), ok: e.endsWith("✅") }));
    return { id: `trap-${i + 1}`, rule, examplesText, examples };
  });
