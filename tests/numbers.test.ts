import { describe, expect, it } from "vitest";
import { ageZh, clockVariants, clockZh, dateZh, familyZh, numberBeforeMeasure, numberZh, quantityZh, weekdayZh, yearZh } from "@/lib/numbers";

describe("QA 4 — 6.9 numbers", () => {
  const cases: [number, string, string][] = [
    [2, "二", "èr"],
    [10, "十", "shí"],
    [12, "十二", "shí èr"],
    [20, "二十", "èr shí"],
    [22, "二十二", "èr shí èr"],
    [99, "九十九", "jiǔ shí jiǔ"],
    [100, "一百", "yì bǎi"],
    [0, "零", "líng"],
    [11, "十一", "shí yī"],
    [19, "十九", "shí jiǔ"],
  ];
  for (const [n, zh, py] of cases) it(`${n} → ${zh}`, () => expect(numberZh(n)).toEqual({ zh, pinyin: py }));
  it("200 = 二百 or 两百", () => {
    expect(numberZh(200).zh).toBe("二百");
    expect(numberZh(200, { twoHundred: "两百" }).zh).toBe("两百");
  });
  it("两 before a measure word only for 2 alone", () => {
    expect(numberBeforeMeasure(2, "ge").zh).toBe("两");
    expect(numberBeforeMeasure(12, "ge").zh).toBe("十二");
    expect(numberBeforeMeasure(22, "ge").zh).toBe("二十二");
    expect(numberBeforeMeasure(1, "ge").pinyin).toBe("yí");
    expect(numberBeforeMeasure(1, "bēi").pinyin).toBe("yì");
  });
});

describe("QA 4 — 6.9 clock times", () => {
  const cases: [number, number, string, string, string[]][] = [
    [2, 0, "两点", "liǎng diǎn", ["两点钟"]],
    [2, 5, "两点零五分", "liǎng diǎn líng wǔ fēn", ["两点零五"]],
    [2, 15, "两点一刻", "liǎng diǎn yí kè", ["两点十五分", "两点十五"]],
    [2, 30, "两点半", "liǎng diǎn bàn", ["两点三十分"]],
    [2, 45, "两点三刻", "liǎng diǎn sān kè", ["两点四十五分"]],
    [12, 0, "十二点", "shí èr diǎn", ["十二点钟"]],
    [12, 40, "十二点四十", "shí èr diǎn sì shí", ["十二点四十分"]],
    [1, 0, "一点", "yì diǎn", ["一点钟"]],
    [11, 0, "十一点", "shí yī diǎn", []],
  ];
  for (const [h, m, zh, py, alts] of cases) {
    it(`${h}:${String(m).padStart(2, "0")} → ${zh}`, () => {
      expect(clockZh(h, m)).toEqual({ zh, pinyin: py });
      const all = clockVariants(h, m).map((v) => v.zh);
      for (const a of alts) expect(all).toContain(a);
      expect(all.some((v) => v.startsWith("二点"))).toBe(false);
    });
  }
  it("part of day goes first: 晚上七点半", () => expect(clockZh(7, 30, "晚上").zh).toBe("晚上七点半"));
});

describe("QA 4 — 6.9 dates, ages, families, quantities", () => {
  it("Feb 2 → 二月二号", () => expect(dateZh(2, 2)).toEqual({ zh: "二月二号", pinyin: "èr yuè èr hào" }));
  it("Dec 12 → 十二月十二号", () => expect(dateZh(12, 12)).toEqual({ zh: "十二月十二号", pinyin: "shí èr yuè shí èr hào" }));
  it("日 in writing", () => expect(dateZh(9, 12, "日").zh).toBe("九月十二日"));
  it("year digit by digit", () => expect(yearZh(2026)).toEqual({ zh: "二〇二六年", pinyin: "èr líng èr liù nián" }));
  it("weekdays", () => {
    expect(weekdayZh(1).zh).toBe("星期一");
    expect(weekdayZh(6).zh).toBe("星期六");
    expect(weekdayZh(7).zh).toBe("星期日");
    expect(weekdayZh(7, "天").zh).toBe("星期天");
  });
  it("age 2 → 两岁", () => expect(ageZh(2)).toEqual({ zh: "两岁", pinyin: "liǎng suì" }));
  it("age 22 → 二十二岁", () => expect(ageZh(22)).toEqual({ zh: "二十二岁", pinyin: "èr shí èr suì" }));
  it("age 18 → 十八岁", () => expect(ageZh(18).zh).toBe("十八岁"));
  it("family 2 → 两口人, 3 → 三口人", () => {
    expect(familyZh(2).zh).toBe("两口人");
    expect(familyZh(3)).toEqual({ zh: "三口人", pinyin: "sān kǒu rén" });
  });
  it("2 cups → 两杯", () => expect(quantityZh(2, "杯", "水")).toEqual({ zh: "两杯水", pinyin: "liǎng bēi shuǐ" }));
  it("12 cups → 十二杯", () => expect(quantityZh(12, "杯", "茶")).toEqual({ zh: "十二杯茶", pinyin: "shí èr bēi chá" }));
  it("1 bottle → 一瓶 yì píng", () => expect(quantityZh(1, "瓶", "可乐")).toEqual({ zh: "一瓶可乐", pinyin: "yì píng kě lè" }));
  it("1 个 → 一个 yí ge", () => expect(quantityZh(1, "个").pinyin).toBe("yí ge"));
});
