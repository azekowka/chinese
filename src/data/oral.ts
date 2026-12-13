// 6.13 Oral Q&A bank (TTS asks; the model answer comes from the self-intro data)
export const ORAL_QUESTIONS = `
你叫什么名字?
请问,你贵姓?
你是哪国人?
你是学生吗?
你家有几口人?
你有没有哥哥?
你爸爸做什么工作?
你妈妈做什么工作?
你的生日是几月几号?
你今年多大?
今天星期几?
现在几点?
你周末喜欢做什么?
你喜欢看电影吗?
你喜欢喝茶还是喝咖啡?
你明天忙不忙?
你想喝点儿什么?
`
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean);

/** Self-intro template (3.9) — only the {slots} are filled. */
export const SELF_INTRO_TEMPLATE =
  "你好!我姓{surname},叫{fullname}。我是{nationality}。我是大学生,我学中文。我家有{N}口人:{members}和我。我爸爸是{job}。我妈妈是{job}。我的生日是{M}月{D}号。我今年{age}岁。我周末常常{hobby1},也喜欢{hobby2}。我喜欢喝{drink}。我觉得学中文很有意思!";

export const DEFAULT_NATIONALITY = { zh: "哈萨克斯坦人", pinyin: "hā sà kè sī tǎn rén", en: "Kazakh" };
