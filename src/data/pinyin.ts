import { rows } from "./parse";

// 6.5 Pinyin rules + drill items

export const TONES = [
  { tone: 1, name: "high level (55)", examples: [["妈", "mā"], ["杯", "bēi"]] },
  { tone: 2, name: "rising (35)", examples: [["麻", "má"], ["茶", "chá"]] },
  { tone: 3, name: "dipping (214)", examples: [["马", "mǎ"], ["好", "hǎo"]] },
  { tone: 4, name: "falling (51)", examples: [["骂", "mà"], ["问", "wèn"]] },
  { tone: 0, name: "neutral (short and light)", examples: [["吗", "ma"], ["名字", "míng zi"]] },
] as const;

export const INITIALS = rows(`
lips | b p m f
tongue tip at the ridge | d t n l
back of the tongue | g k h
tongue tip forward | z c s
tongue tip raised back | zh ch sh r
front of the tongue | j q x
spelling letters | y w
`).map(([place, letters]) => ({ place, letters }));

export const ASPIRATED_PAIRS = "bǎo/pǎo · dā/tā · gē/kē · jiāo/qiāo · zāi/cāi · zhǎo/chǎo";

export const FINALS = [
  { group: "simple", finals: "a o e i u ü" },
  { group: "compound", finals: "ai ei ui ao ou iu ie üe" },
  { group: "special", finals: "er" },
  { group: "front nasal", finals: "an en in un ün" },
  { group: "back nasal", finals: "ang eng ing ong" },
];
export const FINALS_NOTE = "Compare 今 jīn and 京 jīng.";

// Spelling with no initial: final → written
export const NO_INITIAL_SPELLING: [string, string][] = [
  ["i", "yi"], ["ia", "ya"], ["iao", "yao"], ["ie", "ye"], ["iou", "you"], ["ian", "yan"], ["in", "yin"],
  ["iang", "yang"], ["ing", "ying"], ["iong", "yong"],
  ["u", "wu"], ["ua", "wa"], ["uo", "wo"], ["uai", "wai"], ["uei", "wei"], ["uan", "wan"], ["uen", "wen"],
  ["uang", "wang"], ["ueng", "weng"],
  ["ü", "yu"], ["üe", "yue"], ["üan", "yuan"], ["ün", "yun"],
];

export const SHORTENED_FINALS = [
  { full: "iou", short: "iu", char: "六", pinyin: "liù" },
  { full: "uei", short: "ui", char: "贵", pinyin: "guì" },
  { full: "uen", short: "un", char: "顺", pinyin: "shùn" },
];

export const U_UMLAUT_RULES = [
  "After j, q, x, write u but keep the ü sound (举 jǔ, 去 qù, 学 xué, 军 jūn; compare 顺 shùn with uen and 训 xùn with ün).",
  "After n and l, keep the dots (女 nǚ, 律师 lǜ shī; compare 路 lù and 绿 lǜ).",
];

export const TONE_MARK_RULE =
  "Tone-mark placement: (1) a if present (叫 jiào, 快 kuài) → (2) otherwise o or e (都 dōu, 我 wǒ, 谢 xiè, 月 yuè) → (3) iu/ui: the second vowel (六 liù, 九 jiǔ, 贵 guì, 水 shuǐ) → (4) the only vowel (你 nǐ, 书 shū, 女 nǚ). Neutral tone gets no mark.";

// letters | tone | answer
export const PLACEMENT_ITEMS = rows(`
jiao | 4 | jiào
kuai | 4 | kuài
dou | 1 | dōu
wo | 3 | wǒ
xie | 4 | xiè
yue | 4 | yuè
liu | 4 | liù
jiu | 3 | jiǔ
gui | 4 | guì
shui | 3 | shuǐ
ni | 3 | nǐ
shu | 1 | shū
nü | 3 | nǚ
hao | 3 | hǎo
mei | 4 | mèi
xue | 2 | xué
`).map(([letters, tone, answer]) => ({ letters, tone: Number(tone), answer }));

// 3+3 sandhi: phrase | written | spoken
export const SANDHI_ITEMS = rows(`
你好 | nǐ hǎo | ní hǎo
很好 | hěn hǎo | hén hǎo
可以 | kě yǐ | ké yǐ
所以 | suǒ yǐ | suó yǐ
几点 | jǐ diǎn | jí diǎn
好久 | hǎo jiǔ | háo jiǔ
我想 | wǒ xiǎng | wó xiǎng
展览 | zhǎn lǎn | zhán lǎn
`).map(([phrase, written, spoken]) => ({ phrase, written, spoken }));

export const SANDHI_NOTES = [
  "3+3 sandhi: the written mark stays; the spoken first syllable → tone 2.",
  "3 + tone 1/2/4 stays a low tone: 老师 lǎo shī, 几瓶 jǐ píng, 请问 qǐng wèn.",
  "Dictionary entries keep the third-tone mark (小姐 xiǎo jiě); the course practice reading of 小姐 is xiáo jie.",
];

export const YI_RULES = [
  "yī alone, when counting, at the end of a number, and in ordinals or labels (一 yī, 十一 shí yī, 星期一 xīng qī yī, 一月 yī yuè)",
  "yí before tone 4 (一下 yí xià, 一刻 yí kè, 一个 yí ge)",
  "yì before tones 1/2/3 (一杯 yì bēi, 一瓶 yì píng, 一起 yì qǐ)",
];
export const BU_RULES = [
  "bú before tone 4 (不是 bú shì, 不去 bú qù)",
  "bù before tones 1/2/3 (不喝 bù hē, 不忙 bù máng, 不好 bù hǎo)",
  "light inside A-不-A questions and fixed expressions (想不想 xiǎng bu xiǎng, 去不去 qù bu qù, 对不起 duì bu qǐ)",
];

// 一/不 drill items: phrase | answer
export const YIBU_ITEMS = rows(`
一个 | yí ge
一下 | yí xià
一刻 | yí kè
一杯 | yì bēi
一瓶 | yì píng
一起 | yì qǐ
一点儿 | yì diǎnr
一百 | yì bǎi
一本书 | yì běn shū
一张照片 | yì zhāng zhào piàn
一月 | yī yuè
星期一 | xīng qī yī
十一 | shí yī
不是 | bú shì
不去 | bú qù
不错 | bú cuò
不大 | bú dà
不要 | bú yào
不忙 | bù máng
不喝 | bù hē
不好 | bù hǎo
不来 | bù lái
不想 | bù xiǎng
不高 | bù gāo
`).map(([phrase, answer]) => ({ phrase, answer }));

// Neutral-tone words (word | pinyin)
export const NEUTRAL_WORDS = rows(`
妈妈 | mā ma
爸爸 | bà ba
哥哥 | gē ge
姐姐 | jiě jie
弟弟 | dì di
妹妹 | mèi mei
名字 | míng zi
先生 | xiān sheng
什么 | shén me
认识 | rèn shi
朋友 | péng you
喜欢 | xǐ huan
晚上 | wǎn shang
谢谢 | xiè xie
漂亮 | piào liang
`).map(([word, pinyin]) => ({ word, pinyin }));
export const NEUTRAL_PARTICLES = "的 de, 吗 ma, 呢 ne, 吧 ba, 了 le, 呀 ya, 个 ge";
export const NEUTRAL_PITCH_NOTE = "After tones 1/2/3/4, a neutral syllable sits at about pitch 2/3/4/1.";

// 儿化
export const ERHUA = rows(`
哪儿 | nǎr | where
这儿 | zhèr | here
那儿 | nàr | there
事儿 | shìr |
玩儿 | wánr |
聊天儿 | liáo tiānr |
`).map(([word, pinyin, meaning]) => ({ word, pinyin, meaning }));
export const ERHUA_NOTE =
  "哪儿 nǎr (where), 这儿 zhèr (here), 那儿 nàr (there), 事儿 shìr, 玩儿 wánr, 聊天儿 liáo tiānr are each ONE syllable with -r. 女儿 nǚ ér and 儿子 ér zi have 儿 as a full syllable.";

export const APOSTROPHE_NOTE =
  "Apostrophe at a syllable boundary before a-, o-, e-: 白英爱 Bái Yīng'ài · 十二 shí èr. Names are read syllable by syllable: 王朋 wáng péng, 高文中 gāo wén zhōng, 高小音 gāo xiǎo yīn.";

export const MINIMAL_PAIRS_PINYIN = "shēn / sēn / xīn · zì / cì / sì · zhi / chi / shi / ri";

/** Listening minimal-pair sets (prompt 3.5). Pinyin taken from 6.4/6.5. */
export const MINIMAL_PAIR_SETS: { char: string; pinyin: string }[][] = [
  [{ char: "四", pinyin: "sì" }, { char: "十", pinyin: "shí" }, { char: "是", pinyin: "shì" }],
  [{ char: "妈", pinyin: "mā" }, { char: "麻", pinyin: "má" }, { char: "马", pinyin: "mǎ" }, { char: "骂", pinyin: "mà" }],
  [{ char: "今", pinyin: "jīn" }, { char: "京", pinyin: "jīng" }],
];
