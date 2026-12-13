import { rows } from "./parse";

// 6.4 Recognition characters: char | pinyin | meaning | course example

const NUMBERS = `
零 | líng | zero | 二〇一五年
一 | yī | one | 星期一, 一杯
二 | èr | two (counting, numbering) | 二月, 十二
三 | sān | three | 星期三
四 | sì | four | 四口人
五 | wǔ | five | 五点
六 | liù | six | 星期六
七 | qī | seven | 七点半
八 | bā | eight | 十八岁
九 | jiǔ | nine | 九月
十 | shí | ten | 十二号
百 | bǎi | hundred | 一百
两 | liǎng | two (before a measure word) | 两个妹妹
几 | jǐ | how many / which number | 几点
年 | nián | year | 今年
月 | yuè | moon, month | 一月
日 | rì | sun, day, written date | 生日, 星期日
号 | hào | number, spoken date | 十二号
星 | xīng | star | 星期
期 | qī | period of time | 星期几
周 | zhōu | week | 周末
末 | mò | end | 周末
时 | shí | time | 时间, 时候
今 | jīn | current (day/year) | 今天, 今年
明 | míng | bright; next (in 明天) | 明天
昨 | zuó | previous day | 昨天
天 | tiān | sky, day | 星期天
点 | diǎn | o'clock; a little | 七点, 点儿
钟 | zhōng | clock | 两点钟
半 | bàn | half | 七点半
刻 | kè | quarter hour | 三刻
分 | fēn | minute | 两点零五分
岁 | suì | years of age | 几岁, 十八岁
午 | wǔ | noon | 上午, 下午
晚 | wǎn | evening, late | 晚上, 晚饭
`;

const FAMILY = `
我 | wǒ | I, me | 我们
你 | nǐ | you | 你好
您 | nín | you (polite) | 您贵姓?
他 | tā | he, him | 他是我弟弟。
她 | tā | she, her | 她是我姐姐。
们 | men | plural suffix for people | 你们
人 | rén | person | 中国人
姓 | xìng | surname; be surnamed | 我姓李。
什 | shén | (in 什么) | 什么
么 | me | (in 什么, 怎么样) | 什么
名 | míng | name | 名字
字 | zì | character | 汉字, 名字
王 | wáng | a family name | 王先生
李 | lǐ | a family name | 李老师
友 | yǒu | friend | 朋友
国 | guó | country | 中国, 美国
是 | shì | to be | 是学生
不 | bù | not | 不是, 不忙
吗 | ma | yes/no question particle | 你是老师吗?
呢 | ne | follow-up particle | 你呢?
也 | yě | also | 也是学生
学 | xué | study | 学中文
生 | shēng | be born; (in 学生) | 生日, 学生
老 | lǎo | old; (in 老师) | 老师
师 | shī | teacher, professional | 老师, 律师
家 | jiā | home, family | 我家, 回家
爸 | bà | father | 爸爸
妈 | mā | mother | 妈妈
哥 | gē | older brother | 哥哥, 大哥
姐 | jiě | older sister | 姐姐, 二姐
弟 | dì | younger brother | 弟弟
妹 | mèi | younger sister | 妹妹
儿 | ér | child, son | 儿子, 女儿
女 | nǚ | female | 女孩子
男 | nán | male | 男孩子
孩 | hái | child | 孩子
`;

const ACTIONS = `
好 | hǎo | good, well | 你好, 太好了
请 | qǐng | please; invite; treat | 请问, 请客
问 | wèn | ask | 请问
叫 | jiào | call, be named | 你叫什么名字?
见 | jiàn | see, meet | 再见
有 | yǒu | have, exist | 有弟弟
没 | méi | not have; did not | 没有, 没去
和 | hé | and | 王朋和李友
都 | dōu | both, all | 都是学生
做 | zuò | do | 做什么工作
工 | gōng | work, labour | 工作, 工人
作 | zuò | do, work | 工作
忙 | máng | busy | 很忙, 忙不忙
想 | xiǎng | want to; think | 想看电影
觉 | jué / jiào | feel (jué); sleep (jiào) | 觉得, 睡觉
睡 | shuì | sleep | 睡觉
去 | qù | go | 去打球
来 | lái | come | 进来
看 | kàn | look, watch, read | 看电影, 看书
听 | tīng | listen | 听音乐
说 | shuō | speak, say | 说
打 | dǎ | hit; play (ball) | 打球
球 | qiú | ball | 打球, 看球
唱 | chàng | sing | 唱歌
歌 | gē | song | 英文歌
跳 | tiào | jump, dance | 跳舞
舞 | wǔ | dance | 中国舞
书 | shū | book | 看书, 图书馆
电 | diàn | electricity | 电视, 电影
视 | shì | look, vision | 电视
影 | yǐng | shadow, image | 电影
音 | yīn | sound | 音乐
乐 | yuè / lè | music (yuè); happy (lè) | 音乐, 可乐
爱 | ài | love, like | 爱好
`;

const VISITS = `
吃 | chī | eat | 吃饭
饭 | fàn | cooked rice, meal | 晚饭
喝 | hē | drink | 喝茶
水 | shuǐ | water | 一杯水
茶 | chá | tea | 一杯茶
杯 | bēi | cup/glass (measure) | 两杯
瓶 | píng | bottle (measure) | 一瓶可乐
口 | kǒu | mouth; measure for family members | 几口人
个 | gè | general measure word | 一个学生
给 | gěi | give | 给我一杯水
要 | yào | want, need | 我要一瓶可乐。
坐 | zuò | sit | 请坐
进 | jìn | enter | 请进
在 | zài | be at; at | 在学校工作
哪 | nǎ | which, where | 在哪儿?
那 | nà | that; in that case | 那儿, 那我们去吧
这 | zhè | this | 这个孩子
校 | xiào | school | 学校
馆 | guǎn | building for a purpose | 图书馆
认 | rèn | recognize | 认识
朋 | péng | friend | 朋友
回 | huí | return | 回家
玩 | wán | play, have fun | 玩儿
高 | gāo | tall, high | 很高, 高兴
大 | dà | big | 大学
小 | xiǎo | small, young | 小姐
的 | de | links a modifier to a noun | 我的照片
吧 | ba | suggestion/choice particle | 我喝茶吧。
了 | le | action has happened | 喝了一杯水
才 | cái | only then, not until | 十二点才回家
`;

const EXTRA = `
中 | zhōng | middle | 中国
上 | shàng | up, above | 上午
下 | xià | down, below | 下午
喜 | xǐ | (in 喜欢) | 喜欢
欢 | huan | (in 喜欢) | 喜欢
很 | hěn | very | 很忙
谁 | shéi | who | 这是谁?
先 | xiān | (in 先生) | 先生
文 | wén | language, writing | 中文, 英文
英 | yīng | (in 英文, 英国) | 英文
美 | měi | beautiful; (in 美国) | 美国
北 | běi | north | 北京
京 | jīng | capital | 北京
菜 | cài | dish, food | 中国菜
现 | xiàn | (in 现在) | 现在
为 | wèi | for | 为什么
因 | yīn | (in 因为) | 因为
所 | suǒ | (in 所以) | 所以
以 | yǐ | (in 所以, 可以) | 所以
可 | kě | can; (in 可是, 可乐) | 可是, 可以
意 | yì | meaning | 意思
思 | si | (in 意思) | 有意思
常 | cháng | often | 常常
只 | zhǐ | only | 只想
还 | hái | also, else; (in 还是) | 还是
怎 | zěn | how | 怎么样
样 | yàng | appearance, kind | 怎么样
太 | tài | too | 太好了
对 | duì | correct | 对不对
别 | bié | other | 别人
找 | zhǎo | look for | 找别人
聊 | liáo | chat | 聊天儿
介 | jiè | (in 介绍) | 介绍
绍 | shào | (in 介绍) | 介绍
兴 | xìng | (in 高兴) | 高兴
漂 | piào | (in 漂亮) | 漂亮
亮 | liang | (in 漂亮) | 漂亮
咖 | kā | (in 咖啡) | 咖啡
啡 | fēi | (in 咖啡) | 咖啡
照 | zhào | photo | 照片
片 | piàn | piece; (in 照片) | 照片
律 | lǜ | law | 律师
事 | shì | matter, thing | 有事儿
起 | qǐ | (in 一起) | 一起
谢 | xiè | thank | 谢谢
再 | zài | again | 再见
外 | wài | outside, foreign | 外国
`;

export interface RecChar {
  char: string;
  pinyin: string;
  meaning: string;
  example: string;
  deck: RecDeckId;
}

export type RecDeckId = "rec-numbers" | "rec-family" | "rec-actions" | "rec-visits" | "rec-extra";

function parse(raw: string, deck: RecDeckId): RecChar[] {
  return rows(raw).map(([char, pinyin, meaning, example]) => ({ char, pinyin, meaning, example, deck }));
}

export const REC_DECKS: { id: RecDeckId; title: string; items: RecChar[] }[] = [
  { id: "rec-numbers", title: "Numbers & Time chars", items: parse(NUMBERS, "rec-numbers") },
  { id: "rec-family", title: "Names & Family chars", items: parse(FAMILY, "rec-family") },
  { id: "rec-actions", title: "Actions & Hobbies chars", items: parse(ACTIONS, "rec-actions") },
  { id: "rec-visits", title: "Visits & Places chars", items: parse(VISITS, "rec-visits") },
  { id: "rec-extra", title: "Extra chars", items: parse(EXTRA, "rec-extra") },
];

export const ALL_REC_CHARS: RecChar[] = REC_DECKS.flatMap((d) => d.items);
