import { describe, expect, it } from "vitest";
import { buildSelfIntro, EMPTY_PROFILE, modelAnswer } from "@/lib/selfIntro";
import type { Profile } from "@/lib/store";

const base = (patch: Partial<Profile>): Profile => ({
  ...structuredClone(EMPTY_PROFILE),
  ...patch,
});
const text = (p: Profile) => buildSelfIntro(p).map((s) => s.zh).join("");

describe("QA 8 — self-intro generator", () => {
  it("profile A: two older brothers, 22 years old", () => {
    const p = base({
      surname: "王",
      fullname: "王朋",
      nationality: "中国人",
      parents: { 爸爸: true, 妈妈: true },
      siblings: { 哥哥: 2, 姐姐: 0, 弟弟: 0, 妹妹: 0 },
      fatherJob: "律师",
      motherJob: "医生",
      month: "2",
      day: "12",
      age: "22",
      hobby1: "看书",
      hobby2: "唱歌",
      drink: "茶",
    });
    const t = text(p);
    expect(t).toContain("你好!我姓王,叫王朋。");
    expect(t).toContain("我是中国人。");
    expect(t).toContain("我家有五口人:爸爸、妈妈、两个哥哥和我。");
    expect(t).toContain("我爸爸是律师。");
    expect(t).toContain("我妈妈是医生。");
    expect(t).toContain("我的生日是二月十二号。");
    expect(t).toContain("我今年二十二岁。");
    expect(t).toContain("我周末常常看书,也喜欢唱歌。");
    expect(t).toContain("我喜欢喝茶。");
    expect(t).not.toMatch(/二个|二口/);
    const py = buildSelfIntro(p).map((s) => s.pinyin).join(" ");
    expect(py).toContain("liǎng ge gē ge");
    expect(py).toContain("èr shí èr suì");
  });
  it("profile B: 3-person family, one younger sister", () => {
    const t = text(
      base({
        surname: "李",
        fullname: "李友",
        nationality: "美国人",
        parents: { 爸爸: false, 妈妈: true },
        siblings: { 哥哥: 0, 姐姐: 0, 弟弟: 0, 妹妹: 1 },
        age: "18",
      }),
    );
    expect(t).toContain("我家有三口人:妈妈、一个妹妹和我。");
    expect(t).toContain("我今年十八岁。");
    expect(t).toContain("我是美国人。");
  });
  it("profile C: 2-year-old style edge cases and default nationality", () => {
    const t = text(
      base({
        surname: "高",
        fullname: "高文中",
        parents: { 爸爸: true, 妈妈: false },
        siblings: { 哥哥: 0, 姐姐: 1, 弟弟: 2, 妹妹: 0 },
        month: "12",
        day: "2",
        age: "20",
      }),
    );
    expect(t).toContain("我家有五口人:爸爸、一个姐姐、两个弟弟和我。");
    expect(t).toContain("我的生日是十二月二号。");
    expect(t).toContain("我今年二十岁。");
    expect(t).toContain("我是哈萨克斯坦人。");
  });
  it("explicit family count wins (e.g. grandparents at home)", () => {
    const t = text(base({ familyCount: "2", parents: { 爸爸: false, 妈妈: true }, siblings: { 哥哥: 0, 姐姐: 0, 弟弟: 0, 妹妹: 0 } }));
    expect(t).toContain("我家有两口人");
  });
  it("model answers use 6.9 for the current time and weekday (Asia/Shanghai)", () => {
    // 2026-12-14 06:30 UTC = Monday 14:30 in Shanghai
    const now = new Date("2026-12-14T06:30:00Z");
    expect(modelAnswer("今天星期几?", EMPTY_PROFILE, now).answers[0].zh).toContain("星期一");
    expect(modelAnswer("现在几点?", EMPTY_PROFILE, now).answers.map((a) => a.zh).join()).toMatch(/两点半/);
  });
});
