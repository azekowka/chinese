import { rows } from "./parse";

// 6.3 Radicals: radical | pinyin | meaning | examples
const RAW = `
人(亻) | rén | person | 今, 他
刀(刂) | dāo | knife | 分, 到
力 | lì | strength | 加, 助
又 | yòu | hand / again | 友, 取
口 | kǒu | mouth | 叫, 可
囗 | wéi | enclosure | 回, 因
土 | tǔ | earth | 在, 坐
夕 | xī | dusk | 外, 多
大 | dà | big | 天, 太
女 | nǚ | woman | 婆, 好
子 | zǐ | child | 字, 孩
寸 | cùn | inch | 寺, 封
小 | xiǎo | small | 少, 尖
工 | gōng | work | 左, 差
幺 | yāo | tiny | 幻, 幼
弓 | gōng | bow | 引, 弟
心(忄) | xīn | heart | 想, 忙
戈 | gē | spear | 我, 或
手(扌) | shǒu | hand | 拿, 打
日 | rì | sun / day | 早, 明
月 | yuè | moon | 期, 朗
木 | mù | wood | 李, 杯
水(氵) | shuǐ | water | 汞, 洗
火(灬) | huǒ | fire | 烧, 热
田 | tián | field | 男, 留
目 | mù | eye | 看, 睡
示(礻) | shì | ritual | 票, 社
糸(纟) | mì | silk | 素, 红
耳 | ěr | ear | 聋, 聊
衣(衤) | yī | clothing | 袋, 衫
言(讠) | yán | speech | 誓, 说
贝 | bèi | shell / wealth | 贵, 财
走 | zǒu | walk | 趣, 起
足 | zú | foot | 跳, 跑
金(钅) | jīn | metal | 鉴, 钱
门 | mén | door | 间, 闷
隹 | zhuī | short-tailed bird | 难, 集
雨 | yǔ | rain | 零, 雲
食(饣) | shí | food | 餐, 饭
马 | mǎ | horse | 骑, 骂
`;

export interface Radical {
  radical: string;
  pinyin: string;
  meaning: string;
  examples: string[];
}

export const RADICALS: Radical[] = rows(RAW).map(([radical, pinyin, meaning, examples]) => ({
  radical,
  pinyin,
  meaning,
  examples: examples.split(",").map((s) => s.trim()),
}));

export const MOST_USEFUL_RADICALS =
  "Most useful for the exam: 亻 in 他, 忄 in 忙, 扌 in 打, 氵 in 洗, 讠 in 说, 饣 in 饭, 口 in 叫 and 喝, 囗 (a frame) in 回 and 国.";
