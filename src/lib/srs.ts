/** Leitner boxes 1–5 with short intervals that fit one evening + the morning. */
import type { CardState } from "./store";

export const BOX_INTERVAL_MIN = [0, 0, 5, 20, 60, 8 * 60]; // index = box

export type Grade = "again" | "hard" | "good" | "easy";

export function nextState(prev: CardState | undefined, grade: Grade, now = Date.now()): CardState {
  const s: CardState = prev ? { ...prev } : { box: 1, due: now, seen: 0, right: 0, wrong: 0 };
  s.seen++;
  if (grade === "again") {
    s.box = 1;
    s.wrong++;
  } else if (grade === "hard") {
    s.box = Math.max(1, s.box);
    s.right++;
  } else if (grade === "good") {
    s.box = Math.min(5, s.box + 1);
    s.right++;
  } else {
    s.box = Math.min(5, s.box + 2);
    s.right++;
  }
  s.due = now + BOX_INTERVAL_MIN[s.box] * 60 * 1000;
  return s;
}

/** Position (in cards from now) where a card re-appears in the same session. */
export function requeueOffset(grade: Grade): number | null {
  if (grade === "again") return 3;
  if (grade === "hard") return 7;
  return null;
}

export function isMastered(s: CardState | undefined) {
  return !!s && s.box >= 4;
}
