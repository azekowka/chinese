"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Build, MCQ, Question, Reveal, TypeIn, Write, AudioSpec } from "@/lib/questions";
import { clearMistake, recordAnswer, recordPaper, recordRecall, useSettings } from "@/lib/store";
import { playUrl, speak, speakDialogue, stopSpeaking } from "@/lib/tts";
import { numbersToMarks, pinyinEquals } from "@/lib/pinyin";
import { shuffle } from "@/lib/random";
import { pinyinFor } from "@/data/dictionary";
import { PASSAGES } from "@/data/reading";
import { Explanation } from "./Explanation";
import { HanziBox, type HanziBoxHandle } from "./HanziBox";
import { SourceButton } from "./SourceButton";
import { ReadingText } from "./ReadingText";

export interface Result {
  q: Question;
  given: string;
  correct: boolean;
}

interface Props {
  questions: Question[];
  /** "exam": max 2 plays per audio item; "practice": unlimited. */
  mode?: "practice" | "exam";
  /** "end": no per-item feedback (mock exam). */
  feedback?: "instant" | "end";
  record?: boolean;
  mistakesDeck?: boolean;
  onFinish?: (results: Result[]) => void;
  /** Called when the list runs out; return more questions to keep going (infinite drills). */
  onNeedMore?: () => Question[];
  autoplay?: boolean;
  hideSummary?: boolean;
}

export function QuestionRunner({
  questions,
  mode = "practice",
  feedback = "instant",
  record = true,
  mistakesDeck = false,
  onFinish,
  onNeedMore,
  autoplay = true,
  hideSummary = false,
}: Props) {
  const [list, setList] = useState<Question[]>(questions);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [current, setCurrent] = useState<Result | null>(null);
  const [done, setDone] = useState(false);

  // The question list is fixed for the life of this runner. Parents reset it by
  // changing `key` (not by passing a new array): pages often rebuild their array
  // when progress changes, and that must not restart a session mid-way.

  const q = list[i];
  const live = useRef({ results, i, list, current });
  live.current = { results, i, list, current };

  const answer = useCallback(
    (given: string, correct: boolean) => {
      if (current || !q) return;
      const r = { q, given, correct };
      setCurrent(r);
      live.current.current = r;
      if (record) {
        if (q.kind !== "write") recordAnswer(q.module, q, correct);
        else recordAnswer("writing", q, correct);
      }
      if (mistakesDeck && correct) clearMistake(q.id);
      if (feedback === "end") {
        // advance silently
        setTimeout(() => nextRef.current(r), 150);
      }
    },
    [current, q, record, mistakesDeck, feedback],
  );

  const next = useCallback(
    (r: Result | null = live.current.current) => {
      if (!r) return;
      stopSpeaking();
      const { results: prev, i: idx, list: l } = live.current;
      const all = [...prev, r];
      live.current.results = all;
      setResults(all);
      setCurrent(null);
      live.current.current = null;
      if (idx + 1 < l.length) setI(idx + 1);
      else if (onNeedMore) {
        const more = onNeedMore();
        setList((x) => [...x, ...more]);
        setI(idx + 1);
      } else {
        setDone(true);
        onFinish?.(all);
      }
    },
    [onNeedMore, onFinish],
  );

  const nextRef = useRef(next);
  nextRef.current = next;

  // Enter = next
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "Enter" && current && feedback === "instant") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [current, next, feedback]);

  if (done) {
    if (hideSummary) return null;
    return <Summary results={results} onRetry={(wrong) => { setList(wrong.map((r) => r.q)); setI(0); setResults([]); setDone(false); }} />;
  }
  if (!q) return <p className="muted">No items for this selection (check the lesson filter at the top).</p>;

  const right = results.filter((r) => r.correct).length;
  return (
    <div>
      <div className="muted tnum mb-2 flex items-center justify-between text-sm">
        <span>
          {onNeedMore ? `#${i + 1}` : `${i + 1} / ${list.length}`}
          {feedback === "instant" && results.length > 0 && ` · ${right}/${results.length} right`}
        </span>
        {q.lesson ? <span className="chip">L{q.lesson}</span> : null}
      </div>
      <div className="card" key={`${q.id}-${i}`}>
        <QuestionView q={q} mode={mode} answered={current} onAnswer={answer} autoplay={autoplay} reveal={feedback === "instant"} />
        {current && feedback === "instant" && (
          <>
            <Explanation explain={q.explain} correct={q.kind === "reveal" || (q.kind === "write" && q.mode === "paper") ? current.correct : current.correct} source={q.source} lesson={q.lesson} />
            <div className="mt-3 flex justify-end">
              <button className="btn btn-primary" onClick={() => next()} autoFocus>
                Next ↵
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Summary({ results, onRetry }: { results: Result[]; onRetry: (wrong: Result[]) => void }) {
  const right = results.filter((r) => r.correct).length;
  const wrong = results.filter((r) => !r.correct);
  return (
    <div className="card">
      <h2 className="text-xl font-bold">
        Score: {right}/{results.length} ({results.length ? Math.round((right / results.length) * 100) : 0}%)
      </h2>
      {wrong.length > 0 ? (
        <>
          <p className="muted mt-1 text-sm">Answered misses were added to the ❌ Mistakes deck.</p>
          <button className="btn btn-primary mt-3" onClick={() => onRetry(wrong)}>
            Retry the {wrong.length} wrong item{wrong.length > 1 ? "s" : ""}
          </button>
          <ul className="mt-4 space-y-3">
            {wrong.map((r, k) => (
              <li key={k} className="border-t border-slate-200 pt-3 dark:border-slate-700">
                <p className="font-medium">{describe(r.q)}</p>
                <p className="text-sm">
                  Your answer: <span className="zh">{r.given || "— (not answered)"}</span>
                </p>
                <Explanation explain={r.q.explain} correct={null} source={r.q.source} lesson={r.q.lesson} />
              </li>
            ))}
          </ul>
        </>
      ) : results.length ? (
        <p className="mt-2">Perfect! 🎉</p>
      ) : (
        <p className="muted mt-2">No answers yet.</p>
      )}
    </div>
  );
}

export function describe(q: Question): string {
  switch (q.kind) {
    case "mcq":
      return `${q.prompt}${q.promptZh ? ` — ${q.promptZh}` : ""}`;
    case "type":
      return `${q.prompt}${q.promptZh ? ` — ${q.promptZh}` : ""}`;
    case "build":
      return `Build: ${q.prompt}`;
    case "reveal":
      return q.prompt;
    case "write":
      return `Write: ${q.meaning} — ${q.pinyin}`;
  }
}

// ---------------- views ----------------

interface ViewProps<T extends Question> {
  q: T;
  mode: "practice" | "exam";
  answered: Result | null;
  onAnswer: (given: string, correct: boolean) => void;
  autoplay: boolean;
  reveal: boolean;
}

export function QuestionView(props: ViewProps<Question>) {
  const { q } = props;
  switch (q.kind) {
    case "mcq":
      return <MCQView {...(props as ViewProps<MCQ>)} />;
    case "type":
      return <TypeView {...(props as ViewProps<TypeIn>)} />;
    case "build":
      return <BuildView {...(props as ViewProps<Build>)} />;
    case "reveal":
      return <RevealView {...(props as ViewProps<Reveal>)} />;
    case "write":
      return <WriteView {...(props as ViewProps<Write>)} />;
  }
}

export function AudioPlayer({ audio, max, autoplay }: { audio: AudioSpec; max: number | null; autoplay: boolean }) {
  const [plays, setPlays] = useState(0);
  const settings = useSettings();
  const play = useCallback(() => {
    setPlays((p) => {
      if (max !== null && p >= max) return p;
      if (audio.url) playUrl(audio.url);
      else if (audio.lines) speakDialogue(audio.lines);
      else if (audio.text) speak(audio.text);
      return p + 1;
    });
  }, [audio, max]);
  const started = useRef(false);
  useEffect(() => {
    if (autoplay && !started.current) {
      started.current = true;
      const t = setTimeout(play, 250);
      return () => clearTimeout(t);
    }
  }, [autoplay, play]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.code === "Space") {
        e.preventDefault();
        play();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [play]);
  const left = max === null ? null : Math.max(0, max - plays);
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <button className="btn btn-primary" onClick={play} disabled={left === 0}>
        🔊 {plays === 0 ? "Play" : "Play again"} <span className="text-xs opacity-80">(Space)</span>
      </button>
      {left !== null && <span className="muted text-sm">{left} play{left === 1 ? "" : "s"} left</span>}
      {audio.url && <span className="chip">🎙️ teacher audio</span>}
      <span className="muted text-xs">rate {settings.rate.toFixed(2)}</span>
    </div>
  );
}

function MCQView({ q, mode, answered, onAnswer, autoplay, reveal }: ViewProps<MCQ>) {
  const passage = q.passage ? PASSAGES.find((p) => p.id === q.passage) : undefined;
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length && !answered) onAnswer(q.options[n - 1], q.options[n - 1] === q.answer);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [q, answered, onAnswer]);
  return (
    <div>
      {passage && (
        <div className="mb-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
          <ReadingText text={passage.text} />
        </div>
      )}
      {q.audio && <AudioPlayer audio={q.audio} max={mode === "exam" ? 2 : null} autoplay={autoplay} />}
      <p className="mb-2 font-medium">{q.prompt}</p>
      {q.promptZh && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <p className="zh text-4xl leading-snug sm:text-5xl">{q.promptZh}</p>
          {!q.audio && answered && <Speak2 text={q.promptZh} />}
        </div>
      )}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {q.options.map((o, k) => {
          const isAns = o === q.answer;
          const chosen = answered?.given === o;
          const show = answered && reveal;
          return (
            <button
              key={o}
              disabled={!!answered}
              onClick={() => onAnswer(o, isAns)}
              className={`pressable flex min-h-12 items-center gap-3 rounded-lg border px-3 py-2 text-left ${
                show && isAns
                  ? "border-green-500 bg-green-50 dark:bg-green-950"
                  : show && chosen
                    ? "border-red-500 bg-red-50 dark:bg-red-950"
                    : chosen
                      ? "border-slate-500 bg-slate-100 dark:bg-slate-800"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              }`}
            >
              <kbd className="tnum hidden h-5 min-w-5 items-center justify-center rounded border border-slate-200 px-1 font-sans text-[11px] text-slate-400 sm:inline-flex dark:border-slate-700">{k + 1}</kbd>
              <span className={q.optionsZh ? "zh text-2xl" : ""}>{o}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Speak2({ text }: { text: string }) {
  return (
    <button className="btn btn-sm" onClick={() => speak(text.replace(/___/g, ""))} aria-label="Play">
      🔊
    </button>
  );
}

function normTime(s: string) {
  const m = s.trim().match(/^(\d{1,2})\s*[:：.]\s*(\d{2})/);
  if (!m) return s.trim();
  return `${Number(m[1])}:${m[2]}`;
}

function TypeView({ q, mode, answered, onAnswer, autoplay }: ViewProps<TypeIn>) {
  const [v, setV] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
  }, []);
  const check = () => {
    if (answered || !v.trim()) return;
    let ok = false;
    if (q.mode === "digits") ok = q.answers.some((a) => Number(a) === Number(v.trim().replace(/\s/g, "")));
    else if (q.mode === "time") ok = q.answers.some((a) => normTime(a) === normTime(v));
    else ok = q.answers.some((a) => pinyinEquals(v, a));
    onAnswer(q.mode === "pinyin" ? numbersToMarks(v) : v.trim(), ok);
  };
  return (
    <div>
      {q.audio && <AudioPlayer audio={q.audio} max={mode === "exam" ? 2 : null} autoplay={autoplay} />}
      <p className="mb-2 font-medium">{q.prompt}</p>
      {q.promptZh && <p className="zh mb-3 text-5xl">{q.promptZh}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          ref={input}
          value={v}
          onChange={(e) => setV(e.target.value)}
          disabled={!!answered}
          inputMode={q.mode === "digits" ? "numeric" : q.mode === "time" ? "text" : "text"}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={q.mode === "digits" ? "e.g. 47" : q.mode === "time" ? "e.g. 7:30" : "e.g. ni3 hao3"}
          className="min-h-12 flex-1 field px-3 text-lg"
        />
        <button className="btn btn-primary" disabled={!!answered}>
          Check ↵
        </button>
      </form>
      {q.mode === "pinyin" && v && <p className="mt-2 text-xl">→ {numbersToMarks(v)}</p>}
      {answered && !answered.correct && (
        <p className="mt-2">
          Expected: <span className="font-semibold">{q.answers.join(" / ")}</span>
        </p>
      )}
    </div>
  );
}

function BuildView({ q, answered, onAnswer }: ViewProps<Build>) {
  const tiles = useMemo(() => {
    let s = shuffle(q.orders[0].map((t, k) => ({ t, k })));
    // avoid showing the answer already in order
    for (let g = 0; g < 5 && s.map((x) => x.t).join("") === q.orders[0].join("") && s.length > 1; g++) s = shuffle(s);
    return s;
  }, [q]);
  const [picked, setPicked] = useState<number[]>([]);
  const [showPy, setShowPy] = useState(false);
  const used = new Set(picked);
  const built = picked.map((k) => q.orders[0][k]);
  const check = () => {
    const s = built.join("");
    const ok = q.orders.some((o) => o.join("") === s);
    onAnswer(s, ok);
    if (ok) speak(s);
  };
  return (
    <div>
      <p className="mb-1 text-sm font-medium">Build the Chinese sentence:</p>
      <p className="mb-3 text-lg font-semibold">{q.prompt}</p>
      <div className="mb-3 flex min-h-16 flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-2 shadow-[inset_0_0_0_1px_rgb(15_23_42/0.08)] dark:bg-slate-800/50">
        {picked.length === 0 && <span className="muted text-sm">Tap the tiles in order…</span>}
        {picked.map((k, idx) => (
          <button
            key={idx}
            disabled={!!answered}
            onClick={() => setPicked(picked.filter((_, j) => j !== idx))}
            className="pressable zh min-h-12 rounded-lg border border-red-200 bg-red-50 px-3 text-2xl dark:border-red-900 dark:bg-red-950"
          >
            {q.orders[0][k]}
          </button>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        {tiles.map(({ t, k }) => (
          <button
            key={k}
            data-tile
            disabled={used.has(k) || !!answered}
            onClick={() => setPicked([...picked, k])}
            onContextMenu={(e) => {
              e.preventDefault();
              setShowPy(true);
            }}
            className={`pressable zh flex min-h-12 flex-col items-center rounded-lg border px-3 py-1 text-2xl ${
              used.has(k) ? "border-transparent opacity-25" : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
            }`}
          >
            {t}
            {showPy && <span className="text-xs font-normal text-slate-500">{pinyinFor(t)}</span>}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => setShowPy((s) => !s)}>
          {showPy ? "Hide" : "Show"} pinyin
        </button>
        <button className="btn" onClick={() => setPicked([])} disabled={!!answered}>
          Clear
        </button>
        <button className="btn btn-primary" onClick={check} disabled={!!answered || picked.length !== q.orders[0].length}>
          Check
        </button>
      </div>
    </div>
  );
}

function RevealView({ q, answered, onAnswer }: ViewProps<Reveal>) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <p className="mb-3 whitespace-pre-line text-lg">{q.prompt}</p>
      {!shown ? (
        <button className="btn btn-primary" onClick={() => setShown(true)}>
          Reveal
        </button>
      ) : (
        <div>
          <p className="zh whitespace-pre-line text-2xl leading-relaxed">{q.reveal}</p>
          {q.revealSub && <p className="muted mt-2 whitespace-pre-line text-sm">{q.revealSub}</p>}
          {!answered && (
            <div className="mt-3 flex gap-2">
              <button className="btn" onClick={() => onAnswer("✅ self-graded", true)}>
                ✅ I got it
              </button>
              <button className="btn" onClick={() => onAnswer("❌ self-graded", false)}>
                ❌ I missed
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function WriteView({ q, answered, onAnswer }: ViewProps<Write>) {
  const box = useRef<HanziBoxHandle>(null);
  const [mistakes, setMistakes] = useState(0);
  const [revealed, setRevealed] = useState(false);
  return (
    <div>
      <p className="mb-1 text-sm font-medium">{q.mode === "paper" ? "Write on paper, then reveal:" : "Write the character (no outline):"}</p>
      <p className="mb-3 text-2xl font-semibold">
        {q.meaning} — {q.pinyin}
      </p>
      {q.mode === "recall" ? (
        <>
          <HanziBox
            ref={box}
            char={q.char}
            mode="recall"
            size={260}
            onMistake={(n) => setMistakes(n)}
            onComplete={(n) => {
              recordRecall(q.char, n);
              onAnswer(`${n} mistake${n === 1 ? "" : "s"}`, n <= 1);
            }}
          />
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="muted text-sm">Mistakes: {mistakes} (hint after 3)</span>
            {!answered && (
              <button
                className="btn btn-sm"
                onClick={() => {
                  box.current?.reveal();
                  recordRecall(q.char, 99);
                  onAnswer("gave up", false);
                }}
              >
                Give up
              </button>
            )}
          </div>
        </>
      ) : !revealed ? (
        <button className="btn btn-primary" onClick={() => setRevealed(true)}>
          Reveal
        </button>
      ) : (
        <div>
          <HanziBox char={q.char} mode="animate" size={220} />
          {!answered && (
            <div className="mt-3 flex justify-center gap-2">
              <button
                className="btn"
                onClick={() => {
                  recordPaper(q.char, true);
                  onAnswer("✅ self-graded", true);
                }}
              >
                ✅ Correct (incl. stroke order)
              </button>
              <button
                className="btn"
                onClick={() => {
                  recordPaper(q.char, false);
                  onAnswer("❌ self-graded", false);
                }}
              >
                ❌ Wrong
              </button>
            </div>
          )}
        </div>
      )}
      <div className="mt-2 text-right">{!answered && <SourceButton zh={q.source} />}</div>
    </div>
  );
}
