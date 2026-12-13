import { rows, commaList, type Lesson } from "./parse";

// 6.8 Listening items: Chinese | question | options (first = correct)
const RAW = `
我家有五口人。 | How many people are in the family? | 5,4,3,6
我的生日是九月十二号。 | When is the birthday? | Sep 12,Oct 12,Sep 2,Dec 9
明天是星期四。 | What day is tomorrow? | Thursday,Tuesday,Wednesday,Friday
我们晚上七点半见。 | When do they meet? | 7:30 pm,7:30 am,7:15 pm,1:30 pm
现在两点三刻。 | What time is it? | 2:45,2:15,2:30,3:45
他今年十八岁。 | How old is he? | 18,8,80,28
我周末喜欢看书、听音乐。 | What does the speaker like to do on weekends? | Read and listen to music,Watch movies and sing,Play ball and dance,Chat and watch TV
我不喜欢看球。 | What doesn't the speaker like? | Watching ball games,Reading,Movies,Music
王朋和李友都是学生。 | What are Wang Peng and Li You? | Both students,Both teachers,A student and a teacher,Both lawyers
我哥哥是律师。 | What is the older brother's job? | Lawyer,Teacher,Doctor,Student
你喝茶还是喝咖啡? | What is being asked? | Tea or coffee?,Water or cola?,Do you drink tea?,How many cups?
我要一瓶可乐。 | What does the speaker want? | A bottle of cola,A cup of tea,A glass of water,Two bottles of cola
她昨天喝了三杯水。 | How many glasses of water did she drink? | 3,2,1,4
他们晚上十二点才回家。 | When did they go home? | Midnight,10 pm,Noon,2 am
我在学校工作。 | Where does the speaker work? | At a school,At home,At a library,In Beijing
我爸爸是医生,我妈妈是老师。 | What is the mother's job? | Teacher,Doctor,Lawyer,Nurse
我有两个姐姐,没有弟弟。 | Which is true? | Two older sisters; no younger brother,Two younger brothers,One older sister and one younger brother,Two older brothers
今天是十月二十二号,星期六。 | What is today? | Saturday Oct 22,Sunday Oct 22,Saturday Dec 22,Friday Oct 12
我们下午三点一刻见吧。 | When do they meet? | 3:15 pm,3:45 pm,3:30 pm,1:15 pm
我今天很忙,可是明天不忙。 | When is the speaker free? | Tomorrow,Today,Both days,Neither day
他们都不是中国人。 | Which is true? | None of them is Chinese,Not all of them are Chinese,All are Chinese,Only one is Chinese
他们不都是中国人。 | Which is true? | Not all of them are Chinese,None of them is Chinese,All are Chinese,They are all American
我是北京人。 | Where is the speaker from? | Beijing,Shanghai,New York,Shenzhen
请问,你贵姓?—我姓高。 | What is the person's surname? | Gao,Wang,Li,Bai
那个女孩子是我妹妹。 | Who is that girl? | Younger sister,Older sister,Daughter,Friend
他是我大哥的儿子。 | Who is he? | Eldest brother's son,Eldest brother,Younger brother,Father's son
我上午九点去学校。 | When does the speaker go to school? | 9 am,9 pm,10 am,5 am
现在十二点四十。 | What time is it? | 12:40,12:14,10:40,2:40
我们星期五晚上请你吃中国菜。 | What is the plan? | Chinese food Friday evening,American food Friday evening,Chinese food Thursday evening,Movie on Friday
你想喝点儿什么?—给我一杯水吧。 | What does the guest want? | A glass of water,Tea,Cola,Coffee
小王星期一晚上看书。 | When does Xiao Wang read? | Monday evening,Sunday evening,Monday morning,Every day
我常常看电影,有的时候唱歌。 | What does the speaker do often? | Watch movies,Sing,Dance,Read
我觉得看电视没有意思。 | What does the speaker think about TV? | Boring,Interesting,Watches it often,Likes it a lot
因为我明天有事儿,所以不去打球。 | Why isn't the speaker going to play ball? | Has something to do tomorrow,Doesn't like ball games,Is sick,Has no friends to play with
我想去看电影,你去不去? | What is being asked? | Are you going to the movie?,Do you like movies?,What movie?,When is the movie?
二〇二六年十二月十四日 | What is the date? | Dec 14 2026,Oct 14 2026,Dec 4 2026,Dec 14 2016
我妈妈今年四十五岁。 | How old is the mother? | 45,54,40,35
认识你很高兴。 | What does it mean? | Nice to meet you,Long time no see,Please come in,Goodbye
你吃饭了吗?—吃了。 | Has the person eaten? | Yes,No,Not yet but soon,Doesn't say
我家不大,很小。 | Describe the home. | Small,Big,Big and pretty,Doesn't say
`;

const LESSONS: Lesson[] = [2, 3, 3, 3, 3, 3, 4, 4, 2, 2, 3, 5, 5, 5, 5, 2, 2, 3, 3, 3, 2, 2, 1, 1, 2, 2, 3, 3, 3, 5, 4, 4, 4, 4, 4, 3, 3, 5, 5, 5];

export interface ListeningItem {
  id: string;
  lesson: Lesson;
  zh: string;
  question: string;
  options: string[];
  answer: string;
}

export const LISTENING_ITEMS: ListeningItem[] = rows(RAW).map(([zh, question, opts], i) => {
  const options = commaList(opts);
  return { id: `lis-${i + 1}`, lesson: LESSONS[i], zh, question, options, answer: options[0] };
});
export const LISTENING_LESSON_TAGS = LESSONS.length;

export interface Dialogue {
  id: string;
  lesson: Lesson;
  lines: { speaker: "A" | "B"; zh: string }[];
  questions: { question: string; options: string[]; answer: string }[];
}

const DIALOGUES_RAW: { id: string; lesson: Lesson; text: string; qs: string }[] = [
  {
    id: "D1",
    lesson: 1,
    text: "A: 你好!请问你叫什么名字? B: 我叫李友。你呢? A: 我叫王朋。你是老师吗? B: 我不是老师,我是学生。",
    qs: `
What is B's name? | Li You,Wang Peng,Gao Wenzhong,Bai Ying'ai
Is B a teacher? | No, a student,Yes,Doesn't say,B is a lawyer
`,
  },
  {
    id: "D2",
    lesson: 2,
    text: "A: 你家有几口人? B: 我家有六口人:爸爸、妈妈、两个哥哥、一个姐姐和我。 A: 你爸爸做什么工作? B: 我爸爸是医生。",
    qs: `
How many people are in B's family? | 6,5,4,7
What is B's father's job? | Doctor,Lawyer,Teacher,Worker
`,
  },
  {
    id: "D3",
    lesson: 3,
    text: "A: 你明天忙不忙? B: 我明天不忙。 A: 我明天请你吃饭,怎么样? B: 太好了!几点? A: 晚上六点半,好吗? B: 好,明天见!",
    qs: `
Is B busy tomorrow? | No,Yes,Only in the evening,Doesn't say
When will they eat? | Tomorrow 6:30 pm,Today 6:30 pm,Tomorrow 7:30 pm,Tomorrow 6:15 pm
`,
  },
  {
    id: "D4",
    lesson: 4,
    text: "A: 你周末喜欢做什么? B: 我喜欢打球,也喜欢看电影。你呢? A: 我喜欢听音乐。我觉得看球没有意思。",
    qs: `
What does B like? | Playing ball and movies,Music,Singing,Reading
What does A think about watching ball games? | Boring,Interesting,Loves it,Doesn't say
`,
  },
  {
    id: "D5",
    lesson: 5,
    text: "A: 请进,快进来!请坐。你想喝点儿什么? B: 我要一瓶可乐,可以吗? A: 对不起,我们家没有可乐。 B: 那给我一杯水吧。",
    qs: `
What did B ask for first? | A bottle of cola,Tea,Water,Coffee
What does B drink in the end? | A glass of water,Cola,Tea,Coffee
`,
  },
];

/**
 * Options are comma-separated, but the D1 option "No, a student" contains a
 * comma. The prompt's lists have exactly 4 options, so when a split gives 5
 * parts we re-join the first two (see DATA_REVIEW.md).
 */
function dialogueOptions(s: string): string[] {
  const parts = s.split(",").map((x) => x.trim());
  if (parts.length === 5) return [`${parts[0]}, ${parts[1]}`, ...parts.slice(2)];
  return parts;
}

export const DIALOGUES: Dialogue[] = DIALOGUES_RAW.map((d) => ({
  id: d.id,
  lesson: d.lesson,
  lines: d.text
    .split(/\s(?=[AB]: )/)
    .map((seg) => seg.trim())
    .filter(Boolean)
    .map((seg) => ({ speaker: seg.startsWith("A") ? "A" : "B", zh: seg.slice(3).trim() })) as Dialogue["lines"],
  questions: rows(d.qs).map(([question, opts]) => {
    const options = dialogueOptions(opts);
    return { question, options, answer: options[0] };
  }),
}));
