/**
 * Number / time / date generators — implements prompt Section 6.9 exactly.
 * Each generator returns hanzi + pinyin (course convention: 一 with the
 * changed tone where the rules in 6.5 say so).
 */

export interface Spoken {
  zh: string;
  pinyin: string;
}

const DIGIT_ZH = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
const DIGIT_PY = ["líng", "yī", "èr", "sān", "sì", "wǔ", "liù", "qī", "bā", "jiǔ", "shí"];

function join(...parts: Spoken[]): Spoken {
  const ps = parts.filter((p) => p.zh.length > 0);
  return { zh: ps.map((p) => p.zh).join(""), pinyin: ps.map((p) => p.pinyin).join(" ") };
}

/**
 * Counting form of 0–99, 100 and 200 (二 for 2). `twoHundred` chooses 二百/两百.
 * 100 = 一百 (yì bǎi).
 */
export function numberZh(n: number, opts: { twoHundred?: "二百" | "两百" } = {}): Spoken {
  if (!Number.isInteger(n) || n < 0) throw new Error(`unsupported number ${n}`);
  if (n === 100) return { zh: "一百", pinyin: "yì bǎi" };
  if (n === 200) return opts.twoHundred === "两百" ? { zh: "两百", pinyin: "liǎng bǎi" } : { zh: "二百", pinyin: "èr bǎi" };
  if (n > 99) throw new Error(`unsupported number ${n}`);
  if (n <= 10) return { zh: DIGIT_ZH[n], pinyin: DIGIT_PY[n] };
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const parts: Spoken[] = [];
  if (tens > 1) parts.push({ zh: DIGIT_ZH[tens], pinyin: DIGIT_PY[tens] });
  parts.push({ zh: "十", pinyin: "shí" });
  if (ones > 0) parts.push({ zh: DIGIT_ZH[ones], pinyin: DIGIT_PY[ones] });
  return join(...parts);
}

/** Tone of the measure word's first syllable decides 一's tone (yí before 4, yì before 1/2/3). */
function yiBefore(measurePinyin: string): string {
  const first = measurePinyin.split(" ")[0];
  // 个 is written neutral (ge) but is underlyingly tone 4: 一个 = yí ge.
  const tone4 = first === "ge" || /[àèìòùǜ]/.test(first);
  return tone4 ? "yí" : "yì";
}

/**
 * Number before a measure word: 2 alone → 两; 1 alone → 一 with the changed tone;
 * compounds keep 二 / yī (十二个, 二十一个).
 */
export function numberBeforeMeasure(n: number, measurePinyin: string): Spoken {
  if (n === 2) return { zh: "两", pinyin: "liǎng" };
  if (n === 1) return { zh: "一", pinyin: yiBefore(measurePinyin) };
  return numberZh(n);
}

export const MEASURES = {
  个: "ge",
  口: "kǒu",
  杯: "bēi",
  瓶: "píng",
  岁: "suì",
  点: "diǎn",
} as const;

// ---------- Clock time ----------

export type PartOfDay = "上午" | "下午" | "晚上";
export const PART_PY: Record<PartOfDay, string> = { 上午: "shàng wǔ", 下午: "xià wǔ", 晚上: "wǎn shang" };
export const PART_EN: Record<PartOfDay, string> = { 上午: "am (morning)", 下午: "pm (afternoon)", 晚上: "pm (evening)" };

/** Hour 1–12 + 点. 2 → 两点, 12 → 十二点, 1 → 一点 (yì diǎn), 11 → 十一点 (shí yī diǎn). */
export function hourZh(h: number): Spoken {
  if (h < 1 || h > 12) throw new Error(`hour ${h}`);
  return join(numberBeforeMeasure(h, "diǎn"), { zh: "点", pinyin: "diǎn" });
}

/**
 * All accepted readings of a clock time, canonical first.
 * 00 → (nothing) / 钟; 01–09 → 零X分 / 零X; 15 → 一刻 / 十五分; 30 → 半 / 三十分;
 * 45 → 三刻 / 四十五分; other → number (+ 分 optional).
 */
export function clockVariants(h: number, m: number, part?: PartOfDay): Spoken[] {
  if (m < 0 || m > 59) throw new Error(`minute ${m}`);
  const hour = hourZh(h);
  const fen: Spoken = { zh: "分", pinyin: "fēn" };
  let mins: Spoken[];
  if (m === 0) mins = [{ zh: "", pinyin: "" }, { zh: "钟", pinyin: "zhōng" }];
  else if (m < 10) {
    const z = join({ zh: "零", pinyin: "líng" }, numberZh(m));
    mins = [join(z, fen), z];
  } else if (m === 15) mins = [{ zh: "一刻", pinyin: "yí kè" }, join(numberZh(15), fen), numberZh(15)];
  else if (m === 30) mins = [{ zh: "半", pinyin: "bàn" }, join(numberZh(30), fen), numberZh(30)];
  else if (m === 45) mins = [{ zh: "三刻", pinyin: "sān kè" }, join(numberZh(45), fen), numberZh(45)];
  else mins = [numberZh(m), join(numberZh(m), fen)];
  const pre: Spoken = part ? { zh: part, pinyin: PART_PY[part] } : { zh: "", pinyin: "" };
  return mins.map((mm) => join(pre, hour, mm));
}

export function clockZh(h: number, m: number, part?: PartOfDay): Spoken {
  return clockVariants(h, m, part)[0];
}

// ---------- Dates ----------

export function monthZh(month: number): Spoken {
  if (month < 1 || month > 12) throw new Error(`month ${month}`);
  return join(numberZh(month), { zh: "月", pinyin: "yuè" });
}

/** Day of month: 号 in speech (default) or 日 in writing. 一号 = yī hào (a label). */
export function dayZh(day: number, style: "号" | "日" = "号"): Spoken {
  if (day < 1 || day > 31) throw new Error(`day ${day}`);
  return join(numberZh(day), { zh: style, pinyin: style === "号" ? "hào" : "rì" });
}

export function dateZh(month: number, day: number, style: "号" | "日" = "号"): Spoken {
  return join(monthZh(month), dayZh(day, style));
}

/** Year read digit by digit with 〇 (or 零): 二〇二六年 èr líng èr liù nián. */
export function yearZh(year: number, zero: "〇" | "零" = "〇"): Spoken {
  const digits = String(year).split("").map(Number);
  return join(
    ...digits.map((d) => ({ zh: d === 0 ? zero : DIGIT_ZH[d], pinyin: DIGIT_PY[d] })),
    { zh: "年", pinyin: "nián" },
  );
}

export const WEEKDAYS_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Weekday 1 = Monday … 7 = Sunday (星期日 or 星期天). */
export function weekdayZh(d: number, sunday: "日" | "天" = "日"): Spoken {
  if (d < 1 || d > 7) throw new Error(`weekday ${d}`);
  const star: Spoken = { zh: "星期", pinyin: "xīng qī" };
  if (d === 7) return join(star, sunday === "日" ? { zh: "日", pinyin: "rì" } : { zh: "天", pinyin: "tiān" });
  return join(star, { zh: DIGIT_ZH[d], pinyin: DIGIT_PY[d] });
}

// ---------- Ages, family counts, quantities ----------

/** N + 岁 (2 years old = 两岁). */
export function ageZh(n: number): Spoken {
  return join(numberBeforeMeasure(n, "suì"), { zh: "岁", pinyin: "suì" });
}

/** N + 口人 (2 = 两口人). */
export function familyZh(n: number): Spoken {
  return join(numberBeforeMeasure(n, "kǒu"), { zh: "口人", pinyin: "kǒu rén" });
}

export const DRINKS: Record<string, { pinyin: string; en: string; measures: ("杯" | "瓶")[] }> = {
  水: { pinyin: "shuǐ", en: "water", measures: ["杯"] },
  茶: { pinyin: "chá", en: "tea", measures: ["杯"] },
  咖啡: { pinyin: "kā fēi", en: "coffee", measures: ["杯"] },
  可乐: { pinyin: "kě lè", en: "cola", measures: ["杯", "瓶"] },
};

/** N + 杯/瓶 (+ noun), using the 两 rule. */
export function quantityZh(n: number, measure: "杯" | "瓶" | "个", noun = ""): Spoken {
  const mp = MEASURES[measure];
  const parts: Spoken[] = [numberBeforeMeasure(n, mp), { zh: measure, pinyin: mp }];
  if (noun) parts.push({ zh: noun, pinyin: DRINKS[noun]?.pinyin ?? "" });
  return join(...parts);
}

// ---------- helpers for drills ----------

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}
