/** The student's Blackboard files (prompt 1A) and how each maps to a lesson. */

export type Group = "intro" | "pinyin" | "chars" | "L1" | "L2" | "L3" | "L4" | "L5" | "review" | "other";

export interface KnownFile {
  name: string; // as given in the prompt
  folder: string;
  group: Group;
  lesson: number | null;
  part: number | null;
  label: string;
}

export const KNOWN_FILES: KnownFile[] = [
  { name: "1. Introduction.pdf", folder: "", group: "intro", lesson: null, part: null, label: "Introduction" },
  { name: "CLC1101 v-006 221128 (AY24-25 T1) - course outline.pdf", folder: "", group: "intro", lesson: null, part: null, label: "Course outline" },
  { name: "L1.1-1-upload version.pdf", folder: "class ppts", group: "L1", lesson: 1, part: 1, label: "L1.1 (PDF)" },
  { name: "L1.2-upload.pdf", folder: "class ppts", group: "L1", lesson: 1, part: 2, label: "L1.2 (PDF)" },
  { name: "Zhu Siyan_Chinese Pinyin.pptx", folder: "class ppts", group: "pinyin", lesson: null, part: null, label: "Chinese Pinyin" },
  { name: "Zhu Siyan_Chinese Characters.pptx", folder: "class ppts", group: "chars", lesson: null, part: null, label: "Chinese Characters" },
  { name: "Zhu Siyan_Greetings_Part1.pptx", folder: "class ppts", group: "L1", lesson: 1, part: 1, label: "Greetings Part 1" },
  { name: "Zhu Siyan_Greetings_Part2(1).pptx", folder: "class ppts", group: "L1", lesson: 1, part: 2, label: "Greetings Part 2" },
  { name: "Zhu Siyan_Family_Part1.pptx", folder: "class ppts", group: "L2", lesson: 2, part: 1, label: "Family Part 1" },
  { name: "Zhu Siyan_Family_Part2.pptx", folder: "class ppts", group: "L2", lesson: 2, part: 2, label: "Family Part 2" },
  { name: "Zhu Siyan_Dates and Time (1).pptx", folder: "class ppts", group: "L3", lesson: 3, part: 1, label: "Dates and Time Part 1" },
  { name: "CLC1101_L3（2）Dates_and_Time(1).pptx", folder: "class ppts", group: "L3", lesson: 3, part: 2, label: "Dates and Time Part 2" },
  { name: "Zhu Siyan_CLC1101_L4_Hobbies_Part1(1).pptx", folder: "class ppts", group: "L4", lesson: 4, part: 1, label: "Hobbies Part 1" },
  { name: "Zhu Siyan_CLC1101_Hobbies_Part2.pptx", folder: "class ppts", group: "L4", lesson: 4, part: 2, label: "Hobbies Part 2" },
  { name: "Zhu Siyan_Visiting_Friends_Part1.pptx", folder: "class ppts", group: "L5", lesson: 5, part: 1, label: "Visiting Friends Part 1" },
  { name: "Zhu Siyan_Visiting_Friends_Part2.pptx", folder: "class ppts", group: "L5", lesson: 5, part: 2, label: "Visiting Friends Part 2" },
  { name: "01_Chinese_Pinyin.pdf", folder: "useful stuff for final from teacher", group: "review", lesson: null, part: null, label: "Review 01 — Chinese Pinyin" },
  { name: "02_Basic_Chinese_Characters.pdf", folder: "useful stuff for final from teacher", group: "review", lesson: null, part: null, label: "Review 02 — Basic Chinese Characters" },
  { name: "03_Course_Phrases.pdf", folder: "useful stuff for final from teacher", group: "review", lesson: null, part: null, label: "Review 03 — Course Phrases" },
  { name: "04_Sentence_Patterns_and_Grammar.pdf", folder: "useful stuff for final from teacher", group: "review", lesson: null, part: null, label: "Review 04 — Sentence Patterns and Grammar" },
  { name: "Chinese characters.pdf", folder: "useful stuff for final from teacher", group: "review", lesson: null, part: null, label: "The 20 must-write characters" },
];

/**
 * Compare form of a file name: NFKC (full-width （2） → (2)), lower case,
 * "(1)"-style download suffixes removed, spaces/underscores collapsed.
 */
export function normalizeName(name: string): string {
  return name
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s*\(\d+\)(?=\.[a-z0-9]+$)/, "")
    .replace(/[\s_]+/g, " ")
    .trim();
}

const BY_NORM = new Map(KNOWN_FILES.map((k) => [normalizeName(k.name), k]));

export function matchKnown(name: string): KnownFile | undefined {
  return BY_NORM.get(normalizeName(name));
}

/** Best guess for a file that is not in the known list. */
export function guessGroup(name: string): { group: Group; lesson: number | null; part: number | null } {
  const n = normalizeName(name);
  let lesson: number | null = null;
  const lm = n.match(/\bl([1-5])\b|\bl([1-5])[.(]/);
  if (lm) lesson = Number(lm[1] ?? lm[2]);
  else if (n.includes("greeting")) lesson = 1;
  else if (n.includes("family")) lesson = 2;
  else if (n.includes("date") || n.includes("time")) lesson = 3;
  else if (n.includes("hobb")) lesson = 4;
  else if (n.includes("visit")) lesson = 5;
  const pm = n.match(/part\s*([12])/) ?? n.match(/\(([12])\)/);
  const part = pm ? Number(pm[1]) : null;
  if (lesson) return { group: `L${lesson}` as Group, lesson, part };
  if (n.includes("pinyin")) return { group: "pinyin", lesson: null, part: null };
  if (n.includes("character")) return { group: "chars", lesson: null, part: null };
  if (n.includes("intro") || n.includes("outline")) return { group: "intro", lesson: null, part: null };
  return { group: "other", lesson: null, part: null };
}

export const GROUP_ORDER: Group[] = ["intro", "pinyin", "chars", "L1", "L2", "L3", "L4", "L5", "review", "other"];
export const GROUP_LABEL: Record<Group, string> = {
  intro: "Introduction & outline",
  pinyin: "Pinyin",
  chars: "Characters",
  L1: "Lesson 1 — Greetings",
  L2: "Lesson 2 — Family",
  L3: "Lesson 3 — Dates & Time",
  L4: "Lesson 4 — Hobbies",
  L5: "Lesson 5 — Visiting Friends",
  review: "Final review sheets (teacher)",
  other: "Other files",
};
