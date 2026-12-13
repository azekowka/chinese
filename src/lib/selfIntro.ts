/**
 * Self-intro builder (3.9). Follows the template exactly and only fills the
 * slots; a sentence whose field is empty is left out. Numbers follow 6.9.
 */
import { VOCAB_DECKS } from "@/data/vocab";
import { DEFAULT_NATIONALITY } from "@/data/oral";
import { pinyinFor } from "@/data/dictionary";
import type { Profile } from "./store";
import { ageZh, familyZh, monthZh, dayZh, numberBeforeMeasure, clockZh, weekdayZh, WEEKDAYS_EN, type PartOfDay } from "./numbers";
import { shanghaiParts } from "./time";

const vocab = new Map(VOCAB_DECKS.flatMap((d) => d.items).map((v) => [v.word, v]));
const py = (w: string) => vocab.get(w)?.pinyin ?? pinyinFor(w);

export interface Opt {
  zh: string;
  pinyin: string;
  en: string;
}

const COUNTRIES: [string, string][] = [
  ["中国", "Chinese"],
  ["美国", "American"],
  ["英国", "British"],
  ["法国", "French"],
  ["德国", "German"],
  ["日本", "Japanese"],
  ["韩国", "South Korean"],
  ["加拿大", "Canadian"],
  ["墨西哥", "Mexican"],
  ["印度", "Indian"],
  ["越南", "Vietnamese"],
];
export const NATIONALITIES: Opt[] = [DEFAULT_NATIONALITY, ...COUNTRIES.map(([c, en]) => ({ zh: `${c}人`, pinyin: `${py(c)} rén`, en }))];

const JOB_WORDS = ["律师", "老师", "英文老师", "医生", "教授", "经理", "护士", "商人", "军人", "工人", "工程师", "农民"];
export const JOBS: Opt[] = JOB_WORDS.map((w) => ({ zh: w, pinyin: py(w), en: vocab.get(w)!.meaning }));

const HOBBY_EN: Record<string, [string, string]> = {
  打球: ["play ball", "playing ball"],
  看球: ["watch ball games", "watching ball games"],
  看电影: ["watch movies", "watching movies"],
  看电视: ["watch TV", "watching TV"],
  看书: ["read", "reading"],
  听音乐: ["listen to music", "listening to music"],
  唱歌: ["sing", "singing"],
  跳舞: ["dance", "dancing"],
  画画儿: ["draw", "drawing"],
  下棋: ["play chess", "playing chess"],
  上网聊天儿: ["chat online", "chatting online"],
  玩游戏机: ["play video games", "playing video games"],
  逛街: ["go window-shopping", "going window-shopping"],
};
export const HOBBIES: (Opt & { ing: string })[] = Object.entries(HOBBY_EN).map(([w, [en, ing]]) => ({ zh: w, pinyin: py(w), en, ing }));

const DRINK_WORDS = ["茶", "咖啡", "水", "可乐", "果汁", "汽水儿", "矿泉水", "可口可乐", "百事可乐", "雪碧", "菊花茶", "龙井茶"];
export const DRINKS: Opt[] = DRINK_WORDS.map((w) => ({ zh: w, pinyin: py(w), en: vocab.get(w)!.meaning }));

export const MEMBERS = ["爸爸", "妈妈", "哥哥", "姐姐", "弟弟", "妹妹"] as const;
const MEMBER_EN: Record<string, [string, string]> = {
  爸爸: ["dad", "dad"],
  妈妈: ["mom", "mom"],
  哥哥: ["older brother", "older brothers"],
  姐姐: ["older sister", "older sisters"],
  弟弟: ["younger brother", "younger brothers"],
  妹妹: ["younger sister", "younger sisters"],
};

export const EMPTY_PROFILE: Profile = {
  surname: "",
  fullname: "",
  namePinyin: "",
  surnamePinyin: "",
  nationality: DEFAULT_NATIONALITY.zh,
  familyCount: "",
  parents: { 爸爸: true, 妈妈: true },
  siblings: { 哥哥: 0, 姐姐: 0, 弟弟: 0, 妹妹: 0 },
  fatherJob: "",
  motherJob: "",
  month: "",
  day: "",
  age: "",
  hobby1: "",
  hobby2: "",
  drink: "",
};

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const hasHan = (s: string) => /[一-鿿]/.test(s);

export interface Sentence {
  zh: string;
  pinyin: string;
  en: string;
}

function namePy(text: string, given: string) {
  if (given.trim()) return given.trim();
  return hasHan(text) ? pinyinFor(text) : text;
}

export function familyMembers(p: Profile): { zh: string; pinyin: string; en: string; count: number }[] {
  const out: { zh: string; pinyin: string; en: string; count: number }[] = [];
  for (const m of MEMBERS) {
    if (m === "爸爸" || m === "妈妈") {
      if (p.parents[m]) out.push({ zh: m, pinyin: py(m), en: MEMBER_EN[m][0], count: 1 });
    } else {
      const n = p.siblings[m] ?? 0;
      if (n > 0) {
        const num = numberBeforeMeasure(n, "ge");
        out.push({ zh: `${num.zh}个${m}`, pinyin: `${num.pinyin} ge ${py(m)}`, en: `${n === 1 ? "one" : n === 2 ? "two" : n} ${MEMBER_EN[m][n === 1 ? 0 : 1]}`, count: n });
      }
    }
  }
  return out;
}

export function autoFamilyCount(p: Profile) {
  return familyMembers(p).reduce((s, m) => s + m.count, 0) + 1;
}

export function familyCount(p: Profile): number {
  const n = Number(p.familyCount);
  return Number.isInteger(n) && n > 0 ? n : autoFamilyCount(p);
}

export function buildSelfIntro(p: Profile): Sentence[] {
  const out: Sentence[] = [];
  const nat = NATIONALITIES.find((n) => n.zh === p.nationality);
  const job = (w: string) => JOBS.find((j) => j.zh === w);
  const hobby = (w: string) => HOBBIES.find((h) => h.zh === w);
  const drink = DRINKS.find((d) => d.zh === p.drink);

  // 你好!我姓{surname},叫{fullname}。
  if (p.surname.trim() && p.fullname.trim())
    out.push({
      zh: `你好!我姓${p.surname.trim()},叫${p.fullname.trim()}。`,
      pinyin: `nǐ hǎo! wǒ xìng ${namePy(p.surname.trim(), p.surnamePinyin)}, jiào ${namePy(p.fullname.trim(), p.namePinyin)}.`,
      en: `Hello! My surname is ${p.surname.trim()}, and my name is ${p.fullname.trim()}.`,
    });
  else out.push({ zh: "你好!", pinyin: "nǐ hǎo!", en: "Hello!" });
  if (nat) out.push({ zh: `我是${nat.zh}。`, pinyin: `wǒ shì ${nat.pinyin}.`, en: `I'm ${nat.en}.` });
  out.push({ zh: "我是大学生,我学中文。", pinyin: `wǒ shì ${py("大学生")}, wǒ ${py("学中文")}.`, en: "I'm a university student, and I study Chinese." });
  const members = familyMembers(p);
  if (members.length) {
    const n = familyCount(p);
    const fam = familyZh(n);
    const list = members.map((m) => m.zh).join("、");
    const listPy = members.map((m) => m.pinyin).join(", ");
    const listEn = members.map((m) => m.en).join(", ");
    out.push({
      zh: `我家有${fam.zh}:${list}和我。`,
      pinyin: `wǒ jiā yǒu ${fam.pinyin}: ${listPy} hé wǒ.`,
      en: `There are ${n} people in my family: ${listEn} and me.`,
    });
  }
  const fj = job(p.fatherJob);
  if (fj) out.push({ zh: `我爸爸是${fj.zh}。`, pinyin: `wǒ bà ba shì ${fj.pinyin}.`, en: `My dad is a ${fj.en}.` });
  const mj = job(p.motherJob);
  if (mj) out.push({ zh: `我妈妈是${mj.zh}。`, pinyin: `wǒ mā ma shì ${mj.pinyin}.`, en: `My mom is a ${mj.en}.` });
  const M = Number(p.month);
  const D = Number(p.day);
  if (M >= 1 && M <= 12 && D >= 1 && D <= 31) {
    const m = monthZh(M);
    const d = dayZh(D);
    out.push({ zh: `我的生日是${m.zh}${d.zh}。`, pinyin: `wǒ de shēng rì shì ${m.pinyin} ${d.pinyin}.`, en: `My birthday is ${MONTHS_EN[M - 1]} ${D}.` });
  }
  const age = Number(p.age);
  if (Number.isInteger(age) && age >= 1 && age <= 99) {
    const a = ageZh(age);
    out.push({ zh: `我今年${a.zh}。`, pinyin: `wǒ jīn nián ${a.pinyin}.`, en: `I'm ${age} this year.` });
  }
  const h1 = hobby(p.hobby1);
  const h2 = hobby(p.hobby2);
  if (h1 && h2)
    out.push({
      zh: `我周末常常${h1.zh},也喜欢${h2.zh}。`,
      pinyin: `wǒ zhōu mò cháng cháng ${h1.pinyin}, yě xǐ huan ${h2.pinyin}.`,
      en: `On weekends I often ${h1.en}, and I also like ${h2.ing}.`,
    });
  if (drink) out.push({ zh: `我喜欢喝${drink.zh}。`, pinyin: `wǒ xǐ huan hē ${drink.pinyin}.`, en: `I like drinking ${drink.en}.` });
  out.push({ zh: "我觉得学中文很有意思!", pinyin: `wǒ jué de ${py("学中文")} ${py("很有意思")}!`, en: "I think studying Chinese is very interesting!" });
  return out;
}

// ---------------- oral Q&A model answers ----------------

export interface ModelAnswer {
  answers: Sentence[]; // one or more acceptable model answers
  note?: string;
}

export function modelAnswer(question: string, p: Profile, now = new Date()): ModelAnswer {
  const intro = buildSelfIntro(p);
  const find = (start: string) => intro.find((s) => s.zh.startsWith(start));
  const s = (zh: string, pinyin: string, en: string): Sentence => ({ zh, pinyin, en });
  const fill = { answers: [] as Sentence[], note: "Fill in your self-intro on the left to get a personal answer." };
  switch (question) {
    case "你叫什么名字?":
      return p.fullname ? { answers: [s(`我叫${p.fullname}。`, `wǒ jiào ${namePy(p.fullname, p.namePinyin)}.`, `My name is ${p.fullname}.`)] } : fill;
    case "请问,你贵姓?":
      return p.surname ? { answers: [s(`我姓${p.surname}。`, `wǒ xìng ${namePy(p.surname, p.surnamePinyin)}.`, `My surname is ${p.surname}.`)], note: "Never answer 我贵姓." } : fill;
    case "你是哪国人?": {
      const x = find("我是") && intro.find((t) => t.zh.endsWith("人。") && t.zh.startsWith("我是"));
      return x ? { answers: [x] } : fill;
    }
    case "你是学生吗?":
      return { answers: [s("我是学生。", "wǒ shì xué sheng.", "I'm a student.")] };
    case "你家有几口人?": {
      if (!familyMembers(p).length) return fill;
      const f = familyZh(familyCount(p));
      return { answers: [s(`我家有${f.zh}。`, `wǒ jiā yǒu ${f.pinyin}.`, `There are ${familyCount(p)} people in my family.`)] };
    }
    case "你有没有哥哥?": {
      const n = p.siblings["哥哥"] ?? 0;
      if (n > 0) {
        const num = numberBeforeMeasure(n, "ge");
        return { answers: [s(`我有${num.zh}个哥哥。`, `wǒ yǒu ${num.pinyin} ge gē ge.`, `I have ${n} older brother${n > 1 ? "s" : ""}.`)] };
      }
      return { answers: [s("我没有哥哥。", "wǒ méi yǒu gē ge.", "I don't have an older brother.")], note: "没有, never 不有." };
    }
    case "你爸爸做什么工作?": {
      const x = find("我爸爸是");
      return x ? { answers: [x] } : fill;
    }
    case "你妈妈做什么工作?": {
      const x = find("我妈妈是");
      return x ? { answers: [x] } : fill;
    }
    case "你的生日是几月几号?": {
      const x = find("我的生日是");
      return x ? { answers: [x] } : fill;
    }
    case "你今年多大?": {
      const x = find("我今年");
      return x ? { answers: [x] } : fill;
    }
    case "今天星期几?": {
      const t = shanghaiParts(now);
      const w = weekdayZh(t.weekday);
      return { answers: [s(`今天${w.zh}。`, `jīn tiān ${w.pinyin}.`, `Today is ${WEEKDAYS_EN[t.weekday - 1]}.`)], note: "Uses today's date in Asia/Shanghai." };
    }
    case "现在几点?": {
      const t = shanghaiParts(now);
      const h12 = t.hour % 12 === 0 ? 12 : t.hour % 12;
      const part: PartOfDay | undefined = t.hour >= 5 && t.hour < 12 ? "上午" : t.hour >= 12 && t.hour < 18 ? (t.hour === 12 ? undefined : "下午") : t.hour >= 18 ? "晚上" : undefined;
      const c = clockZh(h12, t.minute, part);
      return {
        answers: [s(`现在${c.zh}。`, `xiàn zài ${c.pinyin}.`, `It's ${t.hour}:${String(t.minute).padStart(2, "0")} now.`)],
        note: "Uses the current time in Asia/Shanghai.",
      };
    }
    case "你周末喜欢做什么?": {
      const x = find("我周末常常");
      return x ? { answers: [x] } : fill;
    }
    case "你喜欢看电影吗?": {
      const likes = p.hobby1 === "看电影" || p.hobby2 === "看电影";
      const yes = s("我喜欢看电影。", "wǒ xǐ huan kàn diàn yǐng.", "I like watching movies.");
      const no = s("我不喜欢看电影。", "wǒ bù xǐ huan kàn diàn yǐng.", "I don't like watching movies.");
      return { answers: likes ? [yes] : [yes, no], note: likes ? undefined : "Pick the one that's true for you." };
    }
    case "你喜欢喝茶还是喝咖啡?": {
      const tea = s("我喜欢喝茶。", "wǒ xǐ huan hē chá.", "I like drinking tea.");
      const coffee = s("我喜欢喝咖啡。", "wǒ xǐ huan hē kā fēi.", "I like drinking coffee.");
      if (p.drink === "茶") return { answers: [tea] };
      if (p.drink === "咖啡") return { answers: [coffee] };
      return { answers: [tea, coffee], note: "还是 asks you to choose one." };
    }
    case "你明天忙不忙?":
      return { answers: [s("我明天很忙。", "wǒ míng tiān hěn máng.", "I'm busy tomorrow."), s("我明天不忙。", "wǒ míng tiān bù máng.", "I'm not busy tomorrow.")] };
    case "你想喝点儿什么?": {
      const d = DRINKS.find((x) => x.zh === p.drink);
      return d
        ? { answers: [s(`我喝${d.zh}吧。`, `wǒ hē ${d.pinyin} ba.`, `I'll have ${d.en}.`)] }
        : { answers: [s("我喝茶吧。", "wǒ hē chá ba.", "I'll have tea.")] };
    }
  }
  return fill;
}

export const SELF_CHECKLIST = [
  "Surname with 姓 (我姓…)",
  "Full name with 叫 (叫…)",
  "Nationality with 是…人",
  "Family with 口 (我家有…口人), 两 for 2",
  "Birthday big → small (…月…号)",
  "Age with 岁 (no 是)",
  "Hobbies with 喜欢 / 常常 before the verb",
];
