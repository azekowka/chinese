/** Flashcard decks (3.3), all built from Section 6. */
import { REC_DECKS } from "@/data/recognitionChars";
import { VOCAB_DECKS } from "@/data/vocab";
import { RADICALS } from "@/data/radicals";
import { LOOKALIKE_GROUPS } from "@/data/lookalikes";
import { WORDS } from "@/data/dictionary";
import type { CustomCard } from "./store";

export interface Card {
  id: string;
  deck: string;
  front: string;
  pinyin: string;
  meaning: string;
  example?: string;
  lesson?: number | null;
  /** look-alike / same-group characters for distractors and comparison */
  similar?: string[];
  needsChecking?: boolean;
}

export interface Deck {
  id: string;
  title: string;
  lesson: number | null;
  cards: Card[];
}

let cache: Deck[] | null = null;

export function baseDecks(): Deck[] {
  if (cache) return cache;
  const decks: Deck[] = [];
  for (const d of REC_DECKS)
    decks.push({
      id: d.id,
      title: d.title,
      lesson: null,
      cards: d.items.map((c) => ({ id: `${d.id}:${c.char}`, deck: d.id, front: c.char, pinyin: c.pinyin, meaning: c.meaning, example: c.example })),
    });
  for (const d of VOCAB_DECKS)
    decks.push({
      id: d.id,
      title: d.title,
      lesson: d.lesson,
      cards: d.items.map((v) => ({ id: `${d.id}:${v.word}`, deck: d.id, front: v.word, pinyin: v.pinyin, meaning: v.meaning, lesson: d.lesson })),
    });
  decks.push({
    id: "radicals",
    title: "Radicals",
    lesson: null,
    cards: RADICALS.map((r) => ({
      id: `radicals:${r.radical}`,
      deck: "radicals",
      front: r.radical,
      pinyin: r.pinyin,
      meaning: r.meaning,
      example: r.examples.join(", "),
    })),
  });
  decks.push({
    id: "lookalikes",
    title: "Look-alikes",
    lesson: null,
    cards: LOOKALIKE_GROUPS.flatMap((g) =>
      g.members.map((m) => ({
        id: `lookalikes:${g.id}:${m.char}`,
        deck: "lookalikes",
        front: m.char,
        pinyin: WORDS.get(m.char)?.pinyin ?? "",
        meaning: m.meaning,
        example: g.members.map((x) => `${x.char} ${x.meaning}`).join(" · "),
        similar: g.members.filter((x) => x.char !== m.char).map((x) => x.char),
      })),
    ),
  });
  cache = decks;
  return decks;
}

export function customDeck(custom: CustomCard[]): Deck {
  return {
    id: "custom",
    title: "My added cards (from coverage gaps)",
    lesson: null,
    cards: custom.map((c) => ({ id: `custom:${c.id}`, deck: "custom", front: c.word, pinyin: c.pinyin, meaning: c.meaning, needsChecking: c.needsChecking, example: c.source })),
  };
}

export function allCards(): Card[] {
  return baseDecks().flatMap((d) => d.cards);
}
