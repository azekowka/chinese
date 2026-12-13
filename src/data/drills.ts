import { rows, commaList, type Lesson } from "./parse";

// 6.7 Drill data

// Fill in the blank: sentence with ___ | options (first = correct) | rule
const FILL_RAW = `
我___两个妹妹。 | 有,是,在,没 | 有 = have
我___有弟弟。 | 没,不,也不,都 | The negative of 有 is 没有
我很好,你___? | 呢,吗,吧,了 | 呢 carries the question over
你是老师___? | 吗,呢,吧,什么 | Yes/no question: statement + 吗
我家有五___人。 | 口,个,杯,瓶 | 口 counts family members
我有___个姐姐。 | 两,二,几,十二 | 两 before a measure word
现在___点。(2:00) | 两,二,十二,一 | 2 o'clock = 两点
王朋和李友___是学生。 | 都,也,和,还 | A 和 B 都…
王朋是学生,李友___是学生。 | 也,都,和,不 | 也 = also
你喝茶___喝咖啡? | 还是,和,也,都 | 还是 = "or" in questions
___你请我吃饭?—因为今天是我的生日。 | 为什么,什么,怎么样,几 | 为什么 = why
我今天很忙,___明天不忙。 | 可是,因为,所以,和 | 可是 = but
七点半___? | 怎么样,什么,几,谁 | Proposal + 怎么样
我___学校工作。 | 在,是,有,去 | 在 + place + verb
昨天我喝___三杯水。 | 了,的,吧,吗 | Verb + 了 + quantity
他们晚上十二点___回家。 | 才,了,都,也 | Time + 才 + verb
我介绍___,这是我姐姐。 | 一下,一个,了,吧 | Verb + 一下
你想喝___什么? | 点儿,一下,了,吗 | Verb + 点儿 + noun
___我一杯水吧。 | 给,请,要,有 | 给 + person + thing
这是我___照片。 | 的,了,吧,呢 | Possessor + 的 + noun
你家有___口人? | 几,什么,谁,哪 | 几 + measure word
你爸爸做___工作? | 什么,几,谁,哪儿 | 做什么工作
这个女孩子是___? | 谁,什么,几,哪儿 | 谁 = who
我的书在___? | 哪儿,那儿,什么,谁 | 哪儿 = where
你的生日是几月几___? | 号,点,岁,年 | Spoken date uses 号
你今年多___? | 大,小,几,高 | 你今年多大?
我周末___看电影。 | 常常,还是,可是,因为 | Frequency before the verb
我觉得看球没有___。 | 意思,事儿,时候,工作 | 没有意思 = boring
你明天忙___忙? | 不,没,吗,也 | A-不-A question
你有___有哥哥? | 没,不,也,都 | 有没有
昨天我___喝咖啡。 | 没,不,了,都 | Past didn't = 没
你们家很大,___很漂亮。 | 也,都,和,还是 | 也 links two predicates
我___北京人。 | 是,很,在,有 | NP 是 NP
我___忙。 | 很,是,在,有 | 很 + adjective, no 是
你也喜欢看书,对___对? | 不,没,吗,了 | 对不对
我们明天去看电影,___? | 好吗,什么,谁,几点 | Asks for agreement
那我们去看电影___。 | 吧,吗,呢,了 | 吧 = suggestion
请问,你___姓? | 贵,好,大,什么 | 贵姓 = polite "your surname"
我___王朋。 | 叫,姓,是,有 | 叫 + full name
`;

// Fix the error: wrong | correct | rule
const FIX_RAW = `
我是很忙。 | 我很忙。 | 很 + adjective, never 是 + adjective
我不有弟弟。 | 我没有弟弟。 | The negative of 有 is 没有
他们是都学生。 | 他们都是学生。 | 都 goes before the verb
我看电影明天。 | 我明天看电影。 | Time goes before the verb
你忙不忙吗? | 你忙不忙? | No 吗 with an A-不-A question
你是不是学生吗? | 你是不是学生? | No 吗 with an A-不-A question
昨天我没喝了咖啡。 | 昨天我没喝咖啡。 | No 了 after 没
我不也是老师。 | 我也不是老师。 | 也不, not 不也
我有二个妹妹。 | 我有两个妹妹。 | 两 before a measure word
现在二点。 | 现在两点。 | 2 o'clock = 两点
我工作在学校。 | 我在学校工作。 | 在 + place goes before the verb
我贵姓王。 | 我姓王。 | 贵 is only used when asking politely
你喝茶和喝咖啡? | 你喝茶还是喝咖啡? | "Or" in a question = 还是
我看书常常。 | 我常常看书。 | Frequency goes before the verb
给一杯水我。 | 给我一杯水。 | 给 + person + thing
我喝三杯了水。 | 我喝了三杯水。 | 了 goes right after the verb
我的生日是十二号九月。 | 我的生日是九月十二号。 | Dates go from big to small
我们见明天晚上七点。 | 我们明天晚上七点见。 | Time goes before 见
`;

// Sentence builder / translation: English | tiles separated by / | alternative orders separated by ||
const BUILD_RAW = `
My surname is Li. | 我/姓/李
My name is Wang Peng. | 我/叫/王朋
May I ask your surname? | 请问/你/贵姓
I am not a teacher. | 我/不/是/老师
I am a student too. | 我/也/是/学生
I'm not a teacher either. | 我/也/不/是/老师
I am from Beijing. | 我/是/北京人
What is your name? | 你/叫/什么/名字
How many people are in your family? | 你家/有/几/口/人
There are five people in my family. | 我家/有/五/口/人
What does your father do? | 你爸爸/做/什么/工作
My dad is a lawyer. | 我爸爸/是/律师
I have two younger sisters. | 我/有/两/个/妹妹
Both of them are students. | 他们/都/是/学生
None of them is Chinese. | 他们/都/不/是/中国人
They are not all Chinese. | 他们/不/都/是/中国人
Who is this girl? | 这个/女孩子/是/谁
When is your birthday? | 你的/生日/是/几月/几号
My birthday is September 12. | 我的/生日/是/九月/十二号
How old are you this year? | 你/今年/多大
I am eighteen. | 我/十八/岁
Let's meet tomorrow at 7:30 p.m. | 我们/明天/晚上/七点半/见 || 明天/晚上/我们/七点半/见
Are you busy tomorrow? (A-not-A) | 你/明天/忙/不/忙 || 明天/你/忙/不/忙
Would you like tea or coffee? | 你/喝/茶/还是/喝/咖啡
Why are you treating me to a meal? | 你/为什么/请/我/吃饭
Because I'm busy, I'm not going. | 因为/我/很/忙/所以/我/不/去
I'll treat you to dinner on Thursday. | 我/星期四/请/你/吃/晚饭 || 星期四/我/请/你/吃/晚饭
I'm busy today, but not busy tomorrow. | 我/今天/很/忙/可是/明天/不/忙
I often watch movies on weekends. | 我/周末/常常/看/电影 || 周末/我/常常/看/电影
I like reading. | 我/喜欢/看书
I want to go see a movie. | 我/想/去/看/电影
I think watching ball games is boring. | 我/觉得/看球/没有/意思
I only want to eat and sleep. | 我/只/想/吃饭/睡觉
Let me introduce: this is my older sister. | 我/介绍/一下/这/是/我/姐姐
What would you like to drink? | 你/想/喝/点儿/什么
I'd like a bottle of cola. | 我/要/一/瓶/可乐
Then give me a glass of water. | 那/给/我/一/杯/水/吧
Your home is big and also pretty. | 你们家/很/大/也/很/漂亮
Where is my book? | 我的/书/在/哪儿
I work at the school. | 我/在/学校/工作
Mom drank three glasses of water. | 妈妈/喝/了/三/杯/水
Have you eaten? | 你/吃饭/了/吗
I didn't listen to music yesterday. | 昨天/我/没有/听/音乐 || 我/昨天/没有/听/音乐
They didn't go home until midnight. | 他们/晚上/十二点/才/回家
Tomorrow after dinner I'll go see a movie. | 明天/我/吃/了/晚饭/去/看/电影 || 我/明天/吃/了/晚饭/去/看/电影
`;

/* Lesson tags (app metadata for the lesson filter, not course content). */
const FILL_LESSONS: Lesson[] = [2, 2, 1, 1, 2, 2, 3, 2, 1, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 2, 2, 2, 2, 5, 3, 3, 4, 4, 3, 3, 5, 5, 1, 3, 4, 3, 4, 1, 1];
const FIX_LESSONS: Lesson[] = [3, 2, 2, 4, 3, 3, 5, 1, 2, 3, 5, 1, 3, 4, 5, 5, 3, 3];
const BUILD_LESSONS: Lesson[] = [
  1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5,
  5, 5, 5, 5, 5,
];

export interface FillItem {
  id: string;
  lesson: Lesson;
  sentence: string;
  options: string[];
  answer: string;
  rule: string;
}
export interface FixItem {
  id: string;
  lesson: Lesson;
  wrong: string;
  correct: string;
  rule: string;
}
export interface BuildItem {
  id: string;
  lesson: Lesson;
  english: string;
  /** orders[0] is the main order; tiles are shuffled from it. */
  orders: string[][];
}

export const FILL_ITEMS: FillItem[] = rows(FILL_RAW).map(([sentence, opts, rule], i) => {
  const options = commaList(opts);
  return { id: `fill-${i + 1}`, lesson: FILL_LESSONS[i], sentence, options, answer: options[0], rule };
});

export const FIX_ITEMS: FixItem[] = rows(FIX_RAW).map(([wrong, correct, rule], i) => ({
  id: `fix-${i + 1}`,
  lesson: FIX_LESSONS[i],
  wrong,
  correct,
  rule,
}));

export const BUILD_ITEMS: BuildItem[] = BUILD_RAW.split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
  .map((line, i) => {
    const bar = line.indexOf(" | ");
    const english = line.slice(0, bar).trim();
    const orders = line
      .slice(bar + 3)
      .split("||")
      .map((o) => o.trim().split("/").map((t) => t.trim()));
    return { id: `build-${i + 1}`, lesson: BUILD_LESSONS[i], english, orders };
  });

export const LESSON_TAG_COUNTS = {
  fill: FILL_LESSONS.length,
  fix: FIX_LESSONS.length,
  build: BUILD_LESSONS.length,
};
