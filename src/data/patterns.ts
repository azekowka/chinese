import { rows, type Lesson } from "./parse";

// 6.6 Grammar patterns reference: lesson | pattern | example | pinyin | English | rule
const RAW = `
1 | Subj + 姓 + surname | 我姓李。 | wǒ xìng lǐ. | My surname is Li. | 姓 is a verb; the surname comes after it.
1 | Subj + 叫 + full name | 我叫王朋。 | wǒ jiào wáng péng. | My name is Wang Peng. | Full name after 叫, surname first.
1 | 请问,你贵姓? | 请问,你贵姓?—我姓王。 | qǐng wèn, nǐ guì xìng? — wǒ xìng wáng. | May I ask your surname? — It's Wang. | Polite. Never answer "我贵姓".
1 | NP + 是 + NP | 我是北京人。 | wǒ shì běi jīng rén. | I'm from Beijing. | 是 joins nouns (identity, category, origin). Place + 人.
1 | 不 + verb | 我不是老师。 | wǒ bú shì lǎo shī. | I'm not a teacher. | 不 before the verb; bú before tone 4.
1 | 也 + predicate | 我也是学生。/ 李友也不是老师。 | wǒ yě shì xué sheng. / lǐ yǒu yě bú shì lǎo shī. | I'm a student too. / Li You isn't a teacher either. | 也 before the verb; the negative order is 也不.
1 | 什么 question | 你叫什么名字? | nǐ jiào shén me míng zi? | What's your name? | 什么 sits where the answer goes.
1 | Statement + 吗 | 你是老师吗? | nǐ shì lǎo shī ma? | Are you a teacher? | Keep statement order and add 吗.
1 | Topic + 呢 | 我姓李。你呢? | wǒ xìng lǐ. nǐ ne? | My surname is Li. And you? | Carries the same question over to the other person.
2 | Possessor + 的 + noun | 我大哥的儿子 / 你的照片 | wǒ dà gē de ér zi / nǐ de zhào piàn | my eldest brother's son / your photo | The described noun comes last.
2 | Pronoun + close relation | 我妈妈 / 你弟弟 / 我们家 | wǒ mā ma / nǐ dì di / wǒ men jiā | my mom / your younger brother / our family | 的 is usually dropped with close relations; 王朋的妈妈 keeps it.
2 | 这/那 + measure + noun | 这个女孩子是谁? | zhè ge nǚ hái zi shì shéi? | Who is this girl? | A measure word is needed before the noun; 这 can stand alone (这是谁?).
2 | 有 / 没有 | 你大哥有女儿吗?—他没有女儿。 | nǐ dà gē yǒu nǚ ér ma? — tā méi yǒu nǚ ér. | Does your eldest brother have a daughter? — He has no daughter. | The negative of 有 is 没有, never 不有.
2 | Place + 有 + noun | 我家有五个人。 | wǒ jiā yǒu wǔ ge rén. | There are five people in my family. | 有 = there is/are.
2 | 几 + 口 + 人 | 你家有几口人? | nǐ jiā yǒu jǐ kǒu rén? | How many people are in your family? | 口 counts household members; 个 is general.
2 | 做什么工作 | 你爸爸做什么工作?—我爸爸是律师。 | nǐ bà ba zuò shén me gōng zuò? — wǒ bà ba shì lǜ shī. | What does your dad do? — He's a lawyer. | Answer with 是 + job.
2 | 两 vs 二 | 两个人 / 二姐 / 二十二 | liǎng ge rén / èr jiě / èr shí èr | two people / second older sister / 22 | 两 before a measure word; 二 in counting and numbering. 二百 and 两百 are both OK.
2 | A 和 B 都 + pred | 王朋和李友都是学生。 | wáng péng hé lǐ yǒu dōu shì xué sheng. | Wang Peng and Li You are both students. | 和 joins nouns (before the last item in a list); 都 goes before the predicate.
2 | 不都 | 他们不都是中国人。 | tā men bù dōu shì zhōng guó rén. | They aren't all Chinese. | Not all of them.
2 | 都不 / 都没有 | 他们都不是中国人。/ 他们都没有弟弟。 | tā men dōu bú shì zhōng guó rén. / tā men dōu méi yǒu dì di. | None of them is Chinese. / None of them has a younger brother. | None of them.
3 | Year+month+day+weekday | 二〇一五年七月二十六日,星期日。 | èr líng yī wǔ nián qī yuè èr shí liù rì, xīng qī rì. | Sunday, July 26, 2015. | Big unit first; read year digits one by one; 号 in speech, 日 in writing.
3 | 几月几号 | 你的生日是几月几号?—我的生日是九月十二号。 | nǐ de shēng rì shì jǐ yuè jǐ hào? — wǒ de shēng rì shì jiǔ yuè shí èr hào. | When is your birthday? — September 12. | 是 is optional.
3 | 星期几 | 九月十二号是星期几?—星期四。 | jiǔ yuè shí èr hào shì xīng qī jǐ? — xīng qī sì. | What weekday is Sep 12? — Thursday. | 星期一–六 = Mon–Sat; 星期日 and 星期天 = Sunday.
3 | Age with 岁 | 你今年多大?—我十八岁。 | nǐ jīn nián duō dà? — wǒ shí bā suì. | How old are you? — I'm 18. | No 是 needed. Ask a child 你今年几岁?; ask an elder 您多大年纪了? or 您多大岁数了?
3 | Clock time | 两点 / 两点零五分 / 两点一刻 / 两点半 / 两点三刻 / 十二点四十 | liǎng diǎn / liǎng diǎn líng wǔ fēn / liǎng diǎn yí kè / liǎng diǎn bàn / liǎng diǎn sān kè / shí èr diǎn sì shí | 2:00 / 2:05 / 2:15 / 2:30 / 2:45 / 12:40 | 两 for 2 o'clock; 零 before a single-digit minute; 一刻 = :15, 半 = :30, 三刻 = :45; 分 is optional.
3 | Time before 见 | 我们几点见?—明天晚上七点半见。 | wǒ men jǐ diǎn jiàn? — míng tiān wǎn shang qī diǎn bàn jiàn. | What time shall we meet? — Tomorrow at 7:30 pm. | Day → part of day → clock time → 见.
3 | Predicate + 吗 | 你明天忙吗? | nǐ míng tiān máng ma? | Are you busy tomorrow? | Answer 我明天很忙 / 我明天不忙.
3 | A 不 A | 你明天忙不忙? / 你想不想去打球? | nǐ míng tiān máng bu máng? / nǐ xiǎng bu xiǎng qù dǎ qiú? | Are you busy tomorrow? / Do you want to go play ball? | Already a question: no 吗. With several verbs, repeat the first. With 很/都/常常, use 吗 instead.
3 | 有没有 / 是不是 | 高大哥有没有女儿? / 今天是不是星期五? | gāo dà gē yǒu méi yǒu nǚ ér? / jīn tiān shì bu shì xīng qī wǔ? | Does Gao's eldest brother have a daughter? / Is today Friday? | 有 → 有没有.
3 | A 还是 B | 你喜欢吃中国菜还是美国菜? | nǐ xǐ huan chī zhōng guó cài hái shi měi guó cài? | Do you like Chinese or American food? | 还是 = "or" in questions; answer with a choice.
3 | 为什么 / 因为 | 你为什么请我吃饭?—因为明天是高文中的生日。 | nǐ wèi shén me qǐng wǒ chī fàn? — yīn wèi míng tiān shì gāo wén zhōng de shēng rì. | Why are you treating me? — Because tomorrow is Gao Wenzhong's birthday. | The reason goes after 因为.
3 | 请 + person + action | 我星期四请你吃饭。 | wǒ xīng qī sì qǐng nǐ chī fàn. | I'll treat you to a meal on Thursday. | The guest comes right after 请.
3 | Proposal + 怎么样/好吗 | 七点半怎么样? / 我们去看电影,好吗? | qī diǎn bàn zěn me yàng? / wǒ men qù kàn diàn yǐng, hǎo ma? | How about 7:30? / Let's go to a movie, OK? | 怎么样 asks for an opinion; 好吗/好不好 asks for agreement.
3 | 还 + verb | 还请谁? | hái qǐng shéi? | Who else are you inviting? | 还 adds another person or item.
3 | 可是 | 我今天很忙,可是明天不忙。 | wǒ jīn tiān hěn máng, kě shì míng tiān bù máng. | I'm busy today, but not tomorrow. | Contrast.
3 | 太…了 | 太好了! | tài hǎo le! | Great! | An enthusiastic reaction.
4 | Subj + time + action | 小王星期一晚上看书。 | xiǎo wáng xīng qī yī wǎn shang kàn shū. | Xiao Wang reads on Monday evenings. | Time goes before the verb (or at the start of the sentence).
4 | Time + 常常 + action | 我周末晚上常常看电影。 | wǒ zhōu mò wǎn shang cháng cháng kàn diàn yǐng. | I often watch movies on weekend evenings. | Frequency goes before the verb.
4 | 有的时候…有的时候… | 我有的时候看书,有的时候听音乐。 | wǒ yǒu de shí hou kàn shū, yǒu de shí hou tīng yīn yuè. | Sometimes I read, sometimes I listen to music. | "Sometimes… sometimes…".
4 | 只 + verb | 我只想吃饭、睡觉。 | wǒ zhǐ xiǎng chī fàn, shuì jiào. | I only want to eat and sleep. | 只 goes before what it limits.
4 | 喜欢 + action | 我喜欢看书。 | wǒ xǐ huan kàn shū. | I like reading. | 不喜欢 for the negative.
4 | 想 + action | 我想去看电影。 | wǒ xiǎng qù kàn diàn yǐng. | I want to go see a movie. | 去 + verb = go to do something.
4 | 觉得 + opinion | 我觉得看球没有意思。 | wǒ jué de kàn qiú méi yǒu yì si. | I think watching ball games is boring. | 很有意思 = interesting.
4 | Verb + modifier + object | 睡一个好觉 / 唱英文歌 / 跳中国舞 | shuì yí ge hǎo jiào / chàng yīng wén gē / tiào zhōng guó wǔ | sleep well / sing English songs / do a Chinese dance | Details go before the object.
4 | 那(么) + proposal | 那我们去看电影,怎么样? | nà wǒ men qù kàn diàn yǐng, zěn me yàng? | Then how about a movie? | Responds to what the other person said.
4 | 因为…所以… | 因为我很忙,所以我不去看电影。 | yīn wèi wǒ hěn máng, suǒ yǐ wǒ bú qù kàn diàn yǐng. | Because I'm busy, I'm not going to the movie. | Reason first, result second.
4 | Statement + 对不对 | 你也喜欢看书,对不对? | nǐ yě xǐ huan kàn shū, duì bu duì? | You like reading too, right? | Asks for confirmation.
5 | Verb + 一下 | 我介绍一下,这是我姐姐。 | wǒ jiè shào yí xià, zhè shì wǒ jiě jie. | Let me introduce: this is my older sister. | Softens the action or request.
5 | Verb + (一)点儿 | 你想喝点儿什么? | nǐ xiǎng hē diǎnr shén me? | What would you like to drink? | "A little"; friendly in offers.
5 | … + 吧 | 我喝茶吧。 | wǒ hē chá ba. | I'll have tea. | Makes a suggestion or choice less direct.
5 | 想 + verb / 要 + noun | 我要一瓶可乐,可以吗? | wǒ yào yì píng kě lè, kě yǐ ma? | I'd like a bottle of cola, OK? | A verb phrase after 想; a noun after 要.
5 | 给 + person + thing | 那给我一杯水吧。 | nà gěi wǒ yì bēi shuǐ ba. | Then give me a glass of water. | The recipient comes before the thing.
5 | Subj + 很 + adj | 你们家很大,也很漂亮。 | nǐ men jiā hěn dà, yě hěn piào liang. | Your home is big and pretty. | An adjective is the predicate: no 是.
5 | Subj + 不 + adj | 我家不大,很小。 | wǒ jiā bú dà, hěn xiǎo. | My home isn't big; it's small. | Ask with 你家大吗?
5 | Subj + 在 + place | 我的书在哪儿? | wǒ de shū zài nǎr? | Where is my book? | 哪儿 = where; 那儿 = there.
5 | Subj + 在 + place + verb | 我在学校工作。 | wǒ zài xué xiào gōng zuò. | I work at the school. | The place goes before the verb.
5 | A 还是 B + adj | 姐姐漂亮还是妹妹漂亮? | jiě jie piào liang hái shi mèi mei piào liang? | Who's prettier, the older or the younger sister? | Choice question about a quality.
5 | Meeting phrases | 认识你很高兴。/ 很高兴认识你。/ 是吗? | rèn shi nǐ hěn gāo xìng. / hěn gāo xìng rèn shi nǐ. / shì ma? | Nice to meet you. / Really? (a modest reply to a compliment) | —
5 | Verb + 了 + number + measure + noun | 妈妈喝了三杯水。 | mā ma hē le sān bēi shuǐ. | Mom drank three glasses of water. | 了 right after the verb.
5 | Verb + 了 + quantity | 王朋喝了两杯。 | wáng péng hē le liǎng bēi. | Wang Peng drank two cups. | The object can be dropped if it's known.
5 | … + 了吗 / 了没有 | 你吃饭了吗? / 你吃饭了没有? | nǐ chī fàn le ma? / nǐ chī fàn le méi yǒu? | Have you eaten? | Asks whether it happened.
5 | Verb + 了 + 几 + measure | 你喝了几杯水? | nǐ hē le jǐ bēi shuǐ? | How many glasses did you drink? | 几 replaces the number.
5 | 没(有) + verb | 昨天我没有听音乐。 | zuó tiān wǒ méi yǒu tīng yīn yuè. | I didn't listen to music yesterday. | Didn't happen → 没, and drop 了. 不喝茶 = habit; 昨天没喝茶 = that day.
5 | V1 + 了 + O, V2 | 明天我吃了晚饭去看电影。 | míng tiān wǒ chī le wǎn fàn qù kàn diàn yǐng. | Tomorrow I'll go to a movie after dinner. | The first action is done before the second (can be future).
5 | Time + 才 + verb | 王朋和李友晚上十二点才回家。 | wáng péng hé lǐ yǒu wǎn shang shí èr diǎn cái huí jiā. | They didn't go home until midnight. | 才 = later than expected / not until.
5 | 很晚才 | 她晚上很晚才睡觉。 | tā wǎn shang hěn wǎn cái shuì jiào. | She doesn't go to bed until late. | —
`;

export interface Pattern {
  id: string;
  lesson: Lesson;
  pattern: string;
  example: string;
  pinyin: string;
  english: string;
  rule: string;
}

export const PATTERNS: Pattern[] = rows(RAW).map(([lesson, pattern, example, pinyin, english, rule], i) => ({
  id: `pat-${i + 1}`,
  lesson: Number(lesson) as Lesson,
  pattern,
  example,
  pinyin,
  english,
  rule,
}));

export const MASTER_ORDER = {
  formula: "Subject + Time + Place + Verb + Object",
  example: "我 明天晚上 在家 看 电影。",
};
