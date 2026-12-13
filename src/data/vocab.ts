import { rows, type Lesson } from "./parse";

// 6.12 Vocabulary by lesson: word | pinyin | meaning
const L1 = `
你好 | nǐ hǎo | hello
请问 | qǐng wèn | may I ask
贵姓 | guì xìng | (polite) your surname
名字 | míng zi | name
先生 | xiān sheng | Mr.
小姐 | xiǎo jiě | Miss
老师 | lǎo shī | teacher
学生 | xué sheng | student
中国 | zhōng guó | China
美国 | měi guó | United States
北京 | běi jīng | Beijing
纽约 | niǔ yuē | New York
英国 | yīng guó | United Kingdom
法国 | fǎ guó | France
德国 | dé guó | Germany
日本 | rì běn | Japan
韩国 | hán guó | South Korea
加拿大 | jiā ná dà | Canada
墨西哥 | mò xī gē | Mexico
印度 | yìn dù | India
越南 | yuè nán | Vietnam
加州 | jiā zhōu | California
夏威夷 | xià wēi yí | Hawaii
上海 | shàng hǎi | Shanghai
`;

const L2 = `
爸爸 | bà ba | dad
妈妈 | mā ma | mom
孩子 | hái zi | child
哥哥 | gē ge | older brother
姐姐 | jiě jie | older sister
弟弟 | dì di | younger brother
妹妹 | mèi mei | younger sister
儿子 | ér zi | son
女儿 | nǚ ér | daughter
大哥 | dà gē | eldest brother
大姐 | dà jiě | eldest sister
二姐 | èr jiě | second older sister
兄弟姐妹 | xiōng dì jiě mèi | siblings
小弟 | xiǎo dì | youngest brother
小妹 | xiǎo mèi | youngest sister
照片 | zhào piàn | photo
男孩子 | nán hái zi | boy
女孩子 | nǚ hái zi | girl
工作 | gōng zuò | work; job
律师 | lǜ shī | lawyer
英文老师 | yīng wén lǎo shī | English teacher
医生 | yī shēng | doctor
大学生 | dà xué shēng | university student
教授 | jiào shòu | professor
经理 | jīng lǐ | manager
护士 | hù shi | nurse
商人 | shāng rén | businessperson
军人 | jūn rén | service member
工人 | gōng rén | worker
工程师 | gōng chéng shī | engineer
农民 | nóng mín | farmer
小学 | xiǎo xué | primary school
中学 | zhōng xué | secondary school
初中 | chū zhōng | junior secondary school
高中 | gāo zhōng | senior secondary school
大学 | dà xué | university
学院 | xué yuàn | college
`;

const L3 = `
今天 | jīn tiān | today
明天 | míng tiān | tomorrow
昨天 | zuó tiān | yesterday
现在 | xiàn zài | now
上午 | shàng wǔ | morning
下午 | xià wǔ | afternoon
晚上 | wǎn shang | evening
几月几号 | jǐ yuè jǐ hào | what date
星期几 | xīng qī jǐ | what day of the week
星期日 | xīng qī rì | Sunday
星期天 | xīng qī tiān | Sunday
周末 | zhōu mò | weekend
生日 | shēng rì | birthday
今年 | jīn nián | this year
十八岁 | shí bā suì | 18 years old
一点钟 | yì diǎn zhōng | one o'clock
一刻 | yí kè | quarter hour
三刻 | sān kè | 45 minutes
半 | bàn | half hour
忙不忙 | máng bu máng | busy or not
有事儿 | yǒu shìr | have something to do
几点见 | jǐ diǎn jiàn | what time shall we meet
中国菜 | zhōng guó cài | Chinese food
美国菜 | měi guó cài | American food
晚饭 | wǎn fàn | dinner
为什么 | wèi shén me | why
因为 | yīn wèi | because
可是 | kě shì | but
同学 | tóng xué | classmate
朋友 | péng you | friend
新年 | xīn nián | New Year
情人节 | qíng rén jié | Valentine's Day
母亲节 | mǔ qīn jié | Mother's Day
父亲节 | fù qīn jié | Father's Day
感恩节 | gǎn ēn jié | Thanksgiving
`;

const L4 = `
爱好 | ài hào | hobby
打球 | dǎ qiú | play ball
看球 | kàn qiú | watch a ball game
看电影 | kàn diàn yǐng | watch a movie
看电视 | kàn diàn shì | watch TV
看书 | kàn shū | read
听音乐 | tīng yīn yuè | listen to music
唱歌 | chàng gē | sing
跳舞 | tiào wǔ | dance
睡觉 | shuì jiào | sleep
请客 | qǐng kè | treat others
常常 | cháng cháng | often
有的时候 | yǒu de shí hou | sometimes
喜欢 | xǐ huan | like
想 | xiǎng | want to
觉得 | jué de | think, feel
很有意思 | hěn yǒu yì si | very interesting
没有意思 | méi yǒu yì si | boring
好久不见 | hǎo jiǔ bú jiàn | long time no see
不错 | bú cuò | pretty good
算了 | suàn le | never mind
找别人 | zhǎo bié rén | look for someone else
那么 | nà me | in that case
好吗 | hǎo ma | is that OK
画画儿 | huà huàr | draw, paint
下棋 | xià qí | play chess
上网聊天儿 | shàng wǎng liáo tiānr | chat online
玩游戏机 | wán yóu xì jī | play video games
逛街 | guàng jiē | go window-shopping
麻将 | má jiàng | mahjong
象棋 | xiàng qí | Chinese chess
围棋 | wéi qí | Go
`;

const L5 = `
谁呀 | shéi ya | who is it?
请进 | qǐng jìn | please come in
快进来 | kuài jìn lai | come on in
介绍 | jiè shào | introduce
介绍一下 | jiè shào yí xià | give a brief introduction
认识你很高兴 | rèn shi nǐ hěn gāo xìng | nice to meet you
高兴 | gāo xìng | happy
漂亮 | piào liang | pretty
请坐 | qǐng zuò | please sit
哪儿 | nǎr | where
这儿 | zhèr | here
那儿 | nàr | there
学校 | xué xiào | school
在学校工作 | zài xué xiào gōng zuò | work at the school
茶 | chá | tea
咖啡 | kā fēi | coffee
水 | shuǐ | water
可乐 | kě lè | cola
杯 | bēi | cup/glass (measure)
瓶 | píng | bottle (measure)
要 | yào | want
可以吗 | kě yǐ ma | is that OK?
对不起 | duì bu qǐ | sorry
玩儿 | wánr | have fun, play
图书馆 | tú shū guǎn | library
一起聊天儿 | yì qǐ liáo tiānr | chat together
一起看电视 | yì qǐ kàn diàn shì | watch TV together
喝了两杯 | hē le liǎng bēi | drank two cups
才回家 | cái huí jiā | only then went home
果汁 | guǒ zhī | juice
汽水儿 | qì shuǐr | soda
矿泉水 | kuàng quán shuǐ | mineral water
可口可乐 | kě kǒu kě lè | Coca-Cola
百事可乐 | bǎi shì kě lè | Pepsi
雪碧 | xuě bì | Sprite
菊花茶 | jú huā chá | chrysanthemum tea
龙井茶 | lóng jǐng chá | Dragon Well tea
`;

const VERB_OBJECT = `
吃饭 | chī fàn | eat a meal
吃晚饭 | chī wǎn fàn | eat dinner
吃中国菜 | chī zhōng guó cài | eat Chinese food
有事儿 | yǒu shìr | have something to do
做什么工作 | zuò shén me gōng zuò | do what kind of work
认识李友 | rèn shi lǐ yǒu | know Li You
请客 | qǐng kè | treat guests
打球 | dǎ qiú | play ball
看球 | kàn qiú | watch a ball game
看电影 | kàn diàn yǐng | watch a movie
看电视 | kàn diàn shì | watch TV
看书 | kàn shū | read a book
听音乐 | tīng yīn yuè | listen to music
唱歌 | chàng gē | sing a song
跳舞 | tiào wǔ | dance
睡觉 | shuì jiào | sleep
找别人 | zhǎo bié rén | look for someone else
看朋友 | kàn péng you | visit a friend
喝茶 | hē chá | drink tea
学中文 | xué zhōng wén | study Chinese
聊天儿 | liáo tiānr | chat
回家 | huí jiā | go home
唱英文歌 | chàng yīng wén gē | sing an English song
跳中国舞 | tiào zhōng guó wǔ | do a Chinese dance
睡一个好觉 | shuì yí ge hǎo jiào | get a good night's sleep
看英文书 | kàn yīng wén shū | read an English book
听中国音乐 | tīng zhōng guó yīn yuè | listen to Chinese music
看一个外国电影 | kàn yí ge wài guó diàn yǐng | watch a foreign movie
喝一杯水 | hē yì bēi shuǐ | drink a glass of water
进来 | jìn lai | come in
去看电影 | qù kàn diàn yǐng | go see a movie
去朋友家玩儿 | qù péng you jiā wánr | go to a friend's home to hang out
请你吃饭 | qǐng nǐ chī fàn | treat you to a meal
给我一杯水 | gěi wǒ yì bēi shuǐ | give me a glass of water
一起聊天儿 | yì qǐ liáo tiānr | chat together
`;

const MEASURE = `
一个人 | yí ge rén | one person
两个妹妹 | liǎng ge mèi mei | two younger sisters
四口人 | sì kǒu rén | four people (household)
几口人 | jǐ kǒu rén | how many people (household)
这个孩子 | zhè ge hái zi | this child
那个男学生 | nà ge nán xué sheng | that male student
一杯水 | yì bēi shuǐ | a glass of water
两杯茶 | liǎng bēi chá | two cups of tea
一瓶可乐 | yì píng kě lè | a bottle of cola
一张照片 | yì zhāng zhào piàn | a photo
一本书 | yì běn shū | a book
一盘菜 | yì pán cài | a plate of food
一点儿茶 | yì diǎnr chá | a little tea
`;

export interface VocabItem {
  word: string;
  pinyin: string;
  meaning: string;
}
export type VocabDeckId = "voc-l1" | "voc-l2" | "voc-l3" | "voc-l4" | "voc-l5" | "voc-vo" | "voc-measure";

function parse(raw: string): VocabItem[] {
  return rows(raw).map(([word, pinyin, meaning]) => ({ word, pinyin, meaning }));
}

export const VOCAB_DECKS: { id: VocabDeckId; title: string; lesson: Lesson | null; items: VocabItem[] }[] = [
  { id: "voc-l1", title: "Vocabulary L1 Greetings", lesson: 1, items: parse(L1) },
  { id: "voc-l2", title: "Vocabulary L2 Family & jobs", lesson: 2, items: parse(L2) },
  { id: "voc-l3", title: "Vocabulary L3 Dates, time & invitations", lesson: 3, items: parse(L3) },
  { id: "voc-l4", title: "Vocabulary L4 Hobbies, plans & opinions", lesson: 4, items: parse(L4) },
  { id: "voc-l5", title: "Vocabulary L5 Visiting friends", lesson: 5, items: parse(L5) },
  { id: "voc-vo", title: "Verb-object phrases", lesson: null, items: parse(VERB_OBJECT) },
  { id: "voc-measure", title: "Measure words", lesson: null, items: parse(MEASURE) },
];

export const ALL_VOCAB: VocabItem[] = VOCAB_DECKS.flatMap((d) => d.items);

/**
 * The course's main characters (from the course scope in the prompt).
 * Pinyin as given in 6.5 ("Names are read syllable by syllable").
 */
export const NAMES: VocabItem[] = [
  { word: "王朋", pinyin: "wáng péng", meaning: "Wang Peng (a main character)" },
  { word: "李友", pinyin: "lǐ yǒu", meaning: "Li You (a main character)" },
  { word: "高文中", pinyin: "gāo wén zhōng", meaning: "Gao Wenzhong (a main character)" },
  { word: "白英爱", pinyin: "bái yīng'ài", meaning: "Bai Ying'ai (a main character)" },
  { word: "高小音", pinyin: "gāo xiǎo yīn", meaning: "Gao Xiaoyin (高文中's older sister)" },
];
