// 6.10 Look-alike groups (distractors + "Look-alikes" deck)
const RAW = `
大 big | 太 too | 天 day
日 sun | 月 moon | 目 eye
门 door | 们 plural | 问 ask
马 horse | 妈 mom | 吗 question particle
那 that | 哪 which/where (has 口)
见 see | 视 vision
人 person | 个 measure word
十 ten | 七 seven
他 he | 她 she | 也 also
土 earth | 工 work | 王 a surname
今 current | 们 plural
喝 drink | 叫 call | 吃 eat (all have 口)
`;

export interface LookalikeGroup {
  id: string;
  members: { char: string; meaning: string }[];
}

export const LOOKALIKE_GROUPS: LookalikeGroup[] = RAW.split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
  .map((line, i) => ({
    id: `look-${i + 1}`,
    members: line.split("|").map((part) => {
      const p = part.trim();
      return { char: p.charAt(0), meaning: p.slice(1).trim() };
    }),
  }));

/** All look-alike groups that contain the character. */
export function groupsOf(char: string): LookalikeGroup[] {
  return LOOKALIKE_GROUPS.filter((g) => g.members.some((m) => m.char === char));
}
