import { rows } from "./parse";

// 6.2 Basic strokes: stroke | name | pinyin | how | examples
const STROKES_RAW = `
丶 | 点 | diǎn | short dot | 小, 六
一 | 横 | héng | left to right | 一, 六
丨 | 竖 | shù | top to bottom | 十, 中
丿 | 撇 | piě | down-left | 人, 大
㇏ | 捺 | nà | down-right | 八, 人
㇀ | 提 | tí | up-right | 我, 江
乛 | 横钩 | héng gōu | horizontal then hook down | 你, 字
亅 | 竖钩 | shù gōu | vertical then hook | 小, 你
㇂ | 斜钩 | xié gōu | slanted then hook | 戈, 我
𠃍 | 横折 | héng zhé | right then turn down | 五, 口
𠃊 | 竖折 | shù zhé | down then turn right | 亡, 山
`;

export const BASIC_STROKES = rows(STROKES_RAW).map(([stroke, name, pinyin, how, examples]) => ({
  stroke,
  name,
  pinyin,
  how,
  examples: examples.split(",").map((s) => s.trim()),
}));

export const STROKE_DEFINITION =
  "One stroke = one continuous movement from pen down to pen up (bends and hooks included).";

// Six stroke-order rules: rule | example
const RULES_RAW = `
Left before right | 明 (日 before 月), 川
Top before bottom | 三
Horizontal before vertical | 十
Outside before inside | 月
Centre before sides | 小 (vertical hook, then left, then right)
Fill the inside before closing the frame | 日, 回, 国
`;

/** `demo` = the example character animated next to the rule. */
export const STROKE_RULES = rows(RULES_RAW).map(([rule, example]) => ({
  rule,
  example,
  demo: example.trim().charAt(0),
}));

export const STROKE_SEQUENCES = [
  { char: "人", count: 2, text: "人 (2) left-falling → right-falling" },
  { char: "日", count: 4, text: "日 (4) vertical → horizontal-bend → horizontal → horizontal" },
  { char: "回", count: 6, text: "回 (6)" },
  { char: "明", count: 8, text: "明 (8) = 日 then 月" },
  { char: "氵", count: 3, text: "氵 (3) dot → dot → rising" },
];

// 六书: category | pinyin | meaning | examples
const LIUSHU_RAW = `
象形 | xiàng xíng | pictograph | 人, 山, 日, 月, 木
指事 | zhǐ shì | indicative (a mark points to an idea) | 上, 下, 末
会意 | huì yì | meaning compound | 明 = 日+月, 休 = 亻+木
形声 | xíng shēng | meaning + sound compound | 妈 = 女(meaning)+马(sound), 江, 河, 饭, 姑
转注 | zhuǎn zhù | mutual explanation | 老, 考
假借 | jiǎ jiè | sound loan | 来, 我
`;

export const LIUSHU = rows(LIUSHU_RAW).map(([category, pinyin, meaning, examples]) => ({
  category,
  pinyin,
  meaning,
  examplesText: examples,
  /** The example character of each comma item (its first character). */
  exampleChars: examples.split(",").map((s) => s.trim().charAt(0)),
}));

export const LAYOUTS = [
  { layout: "single component", examples: "人 日 木" },
  { layout: "left-right", examples: "好 妈 明 喝" },
  { layout: "top-bottom", examples: "安 家 学" },
  { layout: "partly enclosed", examples: "问 (门 outside)" },
  { layout: "fully enclosed", examples: "回 国" },
];

export const ANATOMY_EXAMPLE =
  "妈 mā = 女 (meaning: woman) + 马 mǎ (sound clue). Write 女 on the left and 马 on the right, inside one square.";
