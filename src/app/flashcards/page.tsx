"use client";
import { plural } from "@/lib/plural";
import { useCallback, useEffect, useMemo, useState } from "react";
import { baseDecks, customDeck, type Card, type Deck } from "@/lib/cards";
import { getProgress, recordAnswer, update, useProgress } from "@/lib/store";
import { isMastered, nextState, requeueOffset, type Grade } from "@/lib/srs";
import { speak } from "@/lib/tts";
import { groupsOf } from "@/data/lookalikes";
import { shuffle } from "@/lib/random";
import { Speak } from "@/components/Speak";
import { SourceButton } from "@/components/SourceButton";
import { loadIndex, teacherAudio } from "@/lib/courseware/client";
import type { MCQ } from "@/lib/questions";

type Direction = "hanzi" | "meaning" | "audio";
const SESSION_SIZE = 20;

export default function FlashcardsPage() {
  const p = useProgress();
  const decks = useMemo(() => {
    const d = [...baseDecks()];
    if (p.customCards.length) d.push(customDeck(p.customCards));
    return d;
  }, [p.customCards]);
  const filter = p.settings.lessons;
  const visible = decks.filter((d) => !filter.length || d.lesson === null || filter.includes(String(d.lesson)));
  const [deckId, setDeckId] = useState<string | null>(null);
  const [dir, setDir] = useState<Direction>("hanzi");
  const deck = decks.find((d) => d.id === deckId);
  if (deck) return <Session deck={deck} dir={dir} onExit={() => setDeckId(null)} />;
  const now = Date.now();
  return (
    <div>
      <h1 className="page">🃏 Flashcards</h1>
      <div className="card mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">Direction:</span>
        {(
          [
            ["hanzi", "Hanzi → pinyin + meaning (reading)"],
            ["meaning", "Meaning → hanzi (choose)"],
            ["audio", "Audio → meaning (listening)"],
          ] as [Direction, string][]
        ).map(([d, label]) => (
          <button key={d} className={`btn btn-sm ${dir === d ? "btn-on" : ""}`} onClick={() => setDir(d)}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {visible.map((d) => {
          const due = d.cards.filter((c) => p.cards[c.id] && p.cards[c.id].due <= now).length;
          const fresh = d.cards.filter((c) => !p.cards[c.id]).length;
          const mastered = d.cards.filter((c) => isMastered(p.cards[c.id])).length;
          return (
            <button key={d.id} onClick={() => setDeckId(d.id)} className="card pressable min-w-0 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <div className="font-semibold">{d.title}</div>
              <div className="muted text-sm">
                {plural(d.cards.length, "card")} · {due} due · {fresh} new · {mastered} mastered
              </div>
              <div className="zh mt-1 truncate text-lg">{d.cards.slice(0, 12).map((c) => c.front).join(" ")}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function buildQueue(deck: Deck): Card[] {
  const p = getProgress();
  const now = Date.now();
  const due = deck.cards.filter((c) => p.cards[c.id] && p.cards[c.id].due <= now).sort((a, b) => p.cards[a.id].box - p.cards[b.id].box);
  const fresh = deck.cards.filter((c) => !p.cards[c.id]);
  let q = [...shuffle(due), ...fresh].slice(0, SESSION_SIZE);
  if (!q.length) q = shuffle(deck.cards).slice(0, SESSION_SIZE); // all reviewed: free practice
  return q;
}

function distractors(card: Card, deck: Deck): string[] {
  const pool: string[] = [];
  if (card.similar) pool.push(...card.similar);
  if (Array.from(card.front).length === 1) for (const g of groupsOf(card.front)) for (const m of g.members) if (m.char !== card.front) pool.push(m.char);
  const sameLen = deck.cards.filter((c) => c.front !== card.front && Array.from(c.front).length === Array.from(card.front).length).map((c) => c.front);
  const others = deck.cards.filter((c) => c.front !== card.front).map((c) => c.front);
  const uniq = [...new Set([...pool, ...shuffle(sameLen), ...shuffle(others)])].filter((x) => x !== card.front);
  return uniq.slice(0, 3);
}

function Session({ deck, dir, onExit }: { deck: Deck; dir: Direction; onExit: () => void }) {
  const [queue, setQueue] = useState<Card[]>(() => buildQueue(deck));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const card = queue[pos];
  const options = useMemo(() => (card ? shuffle([card.front, ...distractors(card, deck)]) : []), [card, deck]);

  useEffect(() => {
    setAudioUrl(null);
    if (!card) return;
    let alive = true;
    loadIndex().then((idx) => alive && setAudioUrl(teacherAudio(idx, card.front)));
    return () => {
      alive = false;
    };
  }, [card]);

  useEffect(() => {
    if (card && dir === "audio") {
      const t = setTimeout(() => speak(card.front), 200);
      return () => clearTimeout(t);
    }
  }, [card, dir]);

  const grade = useCallback(
    (g: Grade) => {
      if (!card) return;
      update((p) => {
        p.cards[card.id] = nextState(p.cards[card.id], g);
      });
      if (g === "again") {
        setMisses((m) => m + 1);
        const q: MCQ = {
          kind: "mcq",
          id: `card-${card.id}`,
          module: "flashcards",
          lesson: (card.lesson ?? null) as MCQ["lesson"],
          prompt: `Which is "${card.meaning}" (${card.pinyin})?`,
          options: shuffle([card.front, ...distractors(card, deck)]),
          answer: card.front,
          optionsZh: true,
          source: card.front,
          explain: { zh: card.front, pinyin: card.pinyin, en: card.meaning },
        };
        recordAnswer("flashcards", q, false);
      } else recordAnswer("flashcards", { kind: "reveal", id: `card-${card.id}`, module: "flashcards", prompt: "", reveal: "", explain: {} }, true);
      const off = requeueOffset(g);
      setQueue((qq) => {
        if (off === null) return qq;
        const copy = [...qq];
        copy.splice(Math.min(copy.length, pos + 1 + off), 0, card);
        return copy;
      });
      setPos((x) => x + 1);
      setFlipped(false);
      setChosen(null);
    },
    [card, deck, pos],
  );

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!card) return;
      if (dir === "meaning") {
        const n = Number(e.key);
        if (!chosen && n >= 1 && n <= options.length) setChosen(options[n - 1]);
        else if (chosen && e.key === "Enter") grade(chosen === card.front ? "good" : "again");
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        if (!flipped) setFlipped(true);
        else speak(card.front);
      }
      if (flipped) {
        const map: Record<string, Grade> = { "1": "again", "2": "hard", "3": "good", "4": "easy" };
        if (map[e.key]) grade(map[e.key]);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [card, dir, flipped, chosen, options, grade]);

  if (!card)
    return (
      <div className="card text-center">
        <h2 className="text-xl font-bold">Session done 🎉</h2>
        <p className="mt-2">
          {misses} miss{misses === 1 ? "" : "es"} in {deck.title}. {misses < 5 ? "Goal met (fewer than 5)!" : "Goal: fewer than 5 misses — go again."}
        </p>
        <div className="mt-3 flex justify-center gap-2">
          <button
            className="btn btn-primary"
            onClick={() => {
              setQueue(buildQueue(deck));
              setPos(0);
              setMisses(0);
            }}
          >
            Another round
          </button>
          <button className="btn" onClick={onExit}>
            Back to decks
          </button>
        </div>
      </div>
    );

  const back = (
    <div className="mt-4 space-y-1 text-center">
      <p className="zh text-5xl">{card.front}</p>
      <p className="text-2xl font-semibold">{card.pinyin}</p>
      <p className="text-lg">{card.meaning}</p>
      {card.example && <p className="zh muted">{card.example}</p>}
      {card.needsChecking && <p className="text-sm text-amber-700">⚠️ needs checking (taken from slide text)</p>}
      <div className="flex justify-center gap-2 pt-2">
        <Speak text={card.front} />
        {audioUrl && <Speak audioUrl={audioUrl} label="teacher audio" />}
        <SourceButton zh={card.front} lesson={card.lesson} />
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button className="btn btn-sm" onClick={onExit}>
          ← Decks
        </button>
        <span className="muted text-sm">
          {deck.title} · {pos + 1}/{queue.length} · misses {misses}
        </span>
      </div>
      <div className="card min-h-72">
        {dir === "meaning" ? (
          <div>
            <p className="text-center text-2xl font-semibold">{card.meaning}</p>
            <p className="muted text-center">{card.pinyin}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {options.map((o, k) => (
                <button
                  key={o}
                  disabled={!!chosen}
                  onClick={() => setChosen(o)}
                  className={`zh min-h-16 rounded-lg border text-4xl ${
                    chosen && o === card.front ? "border-green-500 bg-green-50 dark:bg-green-950" : chosen === o ? "border-red-500 bg-red-50 dark:bg-red-950" : "border-slate-300 dark:border-slate-600"
                  }`}
                >
                  <span className="muted mr-2 text-xs">{k + 1}</span>
                  {o}
                </button>
              ))}
            </div>
            {chosen && (
              <>
                {back}
                <div className="mt-3 flex justify-end">
                  <button className="btn btn-primary" onClick={() => grade(chosen === card.front ? "good" : "again")}>
                    Next ↵
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="text-center">
            {dir === "hanzi" ? (
              <p className="zh text-7xl">{card.front}</p>
            ) : (
              <div className="flex justify-center">
                <button className="btn btn-primary text-lg" onClick={() => (audioUrl ? new Audio(audioUrl).play() : speak(card.front))}>
                  🔊 Play {audioUrl ? "(🎙️ teacher audio)" : ""}
                </button>
              </div>
            )}
            {!flipped ? (
              <button className="btn mt-6" onClick={() => setFlipped(true)}>
                Flip (Space)
              </button>
            ) : (
              <>
                {back}
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {(
                    [
                      ["again", "Again", "1"],
                      ["hard", "Hard", "2"],
                      ["good", "Good", "3"],
                      ["easy", "Easy", "4"],
                    ] as [Grade, string, string][]
                  ).map(([g, label, key]) => (
                    <button key={g} className={`btn ${g === "again" ? "border-red-400" : g === "good" ? "border-green-500" : ""}`} onClick={() => grade(g)}>
                      {label} <span className="muted text-xs">{key}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
      <p className="muted mt-2 text-xs">Leitner boxes 1–5 · Again → box 1 (comes back in this session) · Hard → stays · Good → +1 · Easy → +2.</p>
    </div>
  );
}
