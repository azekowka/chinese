import { rows, commaList, type Lesson } from "./parse";

// 6.11 Reading passages
export interface Passage {
  id: string;
  title: string;
  lessons: Lesson[];
  text: string;
  questions: { question: string; options: string[]; answer: string }[];
}

function qs(raw: string) {
  return rows(raw).map(([question, opts]) => {
    const options = commaList(opts);
    return { question, options, answer: options[0] };
  });
}

export const PASSAGES: Passage[] = [
  {
    id: "P1",
    title: "P1 — 王朋 (L1–2)",
    lessons: [1, 2],
    text: "你好!我姓王,叫王朋。我是中国人,我是北京人。我是学生,我学英文。我家有五口人:爸爸、妈妈、一个姐姐、一个弟弟和我。我爸爸是律师,我妈妈是英文老师。我姐姐也是老师,我弟弟是学生。",
    questions: qs(`
Where is Wang Peng from? | Beijing,Shanghai,New York,Shenzhen
How many people are in his family? | 5,4,6,3
What is his mother's job? | English teacher,Lawyer,Doctor,Student
What does his older sister do? | Teacher,Lawyer,Student,Doctor
`),
  },
  {
    id: "P2",
    title: "P2 — 生日 (L3)",
    lessons: [3],
    text: "今天是九月十二号,星期四,是我的生日。我今年十八岁。晚上我请我的朋友吃饭,我们吃中国菜。我们七点半见。我的朋友白英爱今天很忙,可是她晚上不忙。",
    questions: qs(`
What is the date today? | September 12,September 2,December 9,October 12
What day of the week is it? | Thursday,Tuesday,Sunday,Saturday
How old is the writer? | 18,8,28,19
What time will they meet? | 7:30,7:15,6:30,12:30
What will they eat? | Chinese food,American food,Nothing,Only tea
When is 白英爱 not busy? | Tonight,Today during the day,Tomorrow,Never
`),
  },
  {
    id: "P3",
    title: "P3 — 周末 (L4)",
    lessons: [4],
    text: "我叫高文中。我周末喜欢打球、看球,也喜欢看电影。我的朋友王朋不喜欢看球,他觉得看球没有意思。他喜欢听音乐、唱歌。这个周末我们想去看电影。",
    questions: qs(`
What does Gao Wenzhong like? | Ball games and movies,Only music,Singing and dancing,Reading books
What does Wang Peng think about watching ball games? | It's boring,It's interesting,He watches often,He has never watched
What does Wang Peng like? | Listening to music and singing,Playing ball,Watching TV,Reading
What do they want to do this weekend? | See a movie,Play ball,Eat Chinese food,Sing
`),
  },
  {
    id: "P4",
    title: "P4 — 看朋友 (L5)",
    lessons: [5],
    text: "昨天晚上,王朋和李友去高文中家玩儿。高文中的姐姐高小音也在家。高小音在学校的图书馆工作。王朋喝了两杯茶,李友喝了一杯水。他们一起聊天儿、看电视,晚上十二点才回家。",
    questions: qs(`
Whose home did they visit? | Gao Wenzhong's,Wang Peng's,Li You's,Bai Ying'ai's
Where does Gao Xiaoyin work? | The school library,A hospital,A law office,At home
What did Li You drink? | A glass of water,Two cups of tea,A bottle of cola,Coffee
When did they go home? | Midnight,10 pm,7:30 pm,Noon
`),
  },
  {
    id: "P5",
    title: "P5 — Note (L3–5)",
    lessons: [3, 4, 5],
    text: "小李:明天是星期六,你忙不忙?我想请你去我家玩儿。我们一起吃晚饭,吃了晚饭去看电影,好吗?我们下午五点半见,怎么样?——小王",
    questions: qs(`
Who wrote the note? | Xiao Wang,Xiao Li,Gao Wenzhong,Bai Ying'ai
What day is tomorrow? | Saturday,Sunday,Friday,Monday
What will they do after dinner? | See a movie,Play ball,Go home,Watch TV
What time does Xiao Wang suggest meeting? | 5:30 pm,5:30 am,3:30 pm,7:30 pm
`),
  },
];

// Signs & labels quiz: word | meaning
const SIGNS_RAW =
  "图书馆 library · 学校 school · 请进 please come in · 请坐 please sit · 中国菜 Chinese food · 美国菜 American food · 星期六 Saturday · 周末 weekend · 晚饭 dinner · 茶 tea · 咖啡 coffee · 可乐 cola · 水 water · 电影 movie · 音乐 music · 生日 birthday · 老师 teacher · 学生 student · 中文 Chinese language · 大学 university";

export const SIGNS: { word: string; meaning: string }[] = SIGNS_RAW.split("·").map((s) => {
  const t = s.trim();
  const sp = t.indexOf(" ");
  return { word: t.slice(0, sp), meaning: t.slice(sp + 1).trim() };
});

export const QUESTION_WORD_TIPS = [
  { word: "几", look: "a number (how many / which number: date, time, count)" },
  { word: "什么", look: "a thing (what) — the answer sits where 什么 is" },
  { word: "谁", look: "a person (who)" },
  { word: "哪儿", look: "a place (where)" },
  { word: "为什么", look: "a reason (why) — look for 因为" },
  { word: "还是", look: "a choice between two things (A or B)" },
];
