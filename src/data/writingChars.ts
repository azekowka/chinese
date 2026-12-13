import { rows } from "./parse";

// 6.1 The 20 must-write characters (teacher's writing list)
// char | pinyin | meaning | example word | stroke count
const RAW = `
一 | yī | one | 星期一 | 1
二 | èr | two | 星期二 | 2
三 | sān | three | 星期三 | 3
十 | shí | ten | 十二点 | 2
人 | rén | person | 中国人 | 2
口 | kǒu | mouth; measure word for family members | 四口人 | 3
个 | gè | general measure word | 一个学生 | 3
上 | shàng | up, above | 上网 | 3
下 | xià | down, below | 下午 | 3
大 | dà | big | 很大 | 3
小 | xiǎo | small | 很小 | 3
女 | nǚ | female | 女儿 | 3
也 | yě | also | 也是学生 | 3
不 | bù | not | 不喜欢 | 4
中 | zhōng | middle, center | 中国 | 4
日 | rì | day, sun | 生日 | 4
天 | tiān | day, sky | 今天 | 4
月 | yuè | month, moon | 九月 | 4
水 | shuǐ | water | 一杯水 | 4
书 | shū | book | 看书 | 4
`;

export interface WritingChar {
  char: string;
  pinyin: string;
  meaning: string;
  example: string;
  strokes: number | null;
  bonus: boolean;
}

export const WRITING_CHARS: WritingChar[] = rows(RAW).map(([char, pinyin, meaning, example, strokes]) => ({
  char,
  pinyin,
  meaning,
  example,
  strokes: Number(strokes),
  bonus: false,
}));

// Bonus writing set: 我 wǒ (I, me) · 你 nǐ (you) · 好 hǎo (good) · 是 shì (to be) · 叫 jiào (be called)
// · 家 jiā (home, family) · 们 men (plural suffix) · 他 tā (he) · 她 tā (she) · 姓 xìng (surname)
const BONUS_RAW = `
我 | wǒ | I, me
你 | nǐ | you
好 | hǎo | good
是 | shì | to be
叫 | jiào | be called
家 | jiā | home, family
们 | men | plural suffix
他 | tā | he
她 | tā | she
姓 | xìng | surname
`;

export const BONUS_CHARS: WritingChar[] = rows(BONUS_RAW).map(([char, pinyin, meaning]) => ({
  char,
  pinyin,
  meaning,
  example: "",
  strokes: null,
  bonus: true,
}));

export const ALL_WRITING = [...WRITING_CHARS, ...BONUS_CHARS];
