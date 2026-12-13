"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { accuracy, setSettings, useProgress, writingMastered } from "@/lib/store";
import { WRITING_CHARS } from "@/data/writingChars";
import { allCards } from "@/lib/cards";
import { isMastered } from "@/lib/srs";
import { ProgressBar } from "@/components/ProgressBar";
import { defaultExamLocal, fromShanghaiLocal, minutesOfDay } from "@/lib/time";

const PLAN = [
  { from: "19:00", to: "19:45", block: "✍️ 20 must-write characters", goal: "Write all 20 from memory with the right stroke order", href: "/writing" },
  { from: "19:45", to: "20:35", block: "🧩 Sentence frames", goal: "Build every frame without hints", href: "/grammar" },
  { from: "20:35", to: "20:50", block: "☕ Break", goal: "Stand up, drink water, rest your eyes", href: "/break" },
  { from: "20:50", to: "21:30", block: "🃏 Reading recognition", goal: "Fewer than 5 misses per deck", href: "/flashcards" },
  { from: "21:30", to: "22:00", block: "🎧 Listening + 🔤 Pinyin", goal: "Catch every number and time on the first play", href: "/listening" },
  { from: "22:00", to: "22:45", block: "📝 Mock exam + 🗣️ self-intro", goal: "Mock done and reviewed", href: "/mock" },
  { from: "22:45", to: "23:00", block: "❌ Mistakes deck", goal: "Only the misses. Then SLEEP", href: "/mistakes" },
  { from: "Morning", to: "30 min", block: "🌅 Warm-up", goal: "Rewrite the 20 characters, read Traps, say your self-intro aloud once", href: "/warmup" },
];

const toMin = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
};

export default function Home() {
  const p = useProgress();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  const examLocal = p.settings.examTime ?? (now ? defaultExamLocal(now) : null);
  const exam = examLocal ? fromShanghaiLocal(examLocal) : null;
  const diff = exam && now ? exam.getTime() - now.getTime() : null;
  const mins = now ? minutesOfDay(now) : -1;
  const written = WRITING_CHARS.filter((c) => writingMastered(p.writing[c.char])).length;
  const cards = allCards();
  const mastered = cards.filter((c) => isMastered(p.cards[c.id])).length;
  const g = accuracy(p, ["grammar"]);
  const l = accuracy(p, ["listening", "listening-gen"]);
  const lastMock = p.mocks[p.mocks.length - 1];
  return (
    <div className="space-y-4">
      <section className="card flex flex-wrap items-center gap-3">
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">
            CLC1101 Final Trainer <span className="zh">加油!</span>
          </h1>
          <p className="muted prose-w text-sm">Lessons 1–5 · writing, reading, listening (+ oral). Everything here comes from your teacher&apos;s review sheets.</p>
        </div>
        <div className="text-right">
          <div className="muted text-xs uppercase">Exam: tomorrow</div>
          <div className="text-2xl font-bold tabular-nums" suppressHydrationWarning>
            {diff === null ? "…" : diff <= 0 ? "Good luck! 🍀" : `${Math.floor(diff / 3600000)}h ${Math.floor((diff % 3600000) / 60000)}m`}
          </div>
          <label className="muted text-xs">
            Exam time (Shanghai):{" "}
            <input
              type="datetime-local"
              value={examLocal ?? ""}
              onChange={(e) => setSettings({ examTime: e.target.value || null })}
              className="tnum rounded-md bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800"
            />
          </label>
        </div>
      </section>

      <section className="card grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ProgressBar label="✍️ Characters you can write" value={written} max={20} />
        <ProgressBar label="🃏 Cards mastered (box ≥ 4)" value={mastered} max={cards.length} />
        <ProgressBar label="🧩 Grammar accuracy" value={g.right} max={g.total} detail={g.pct === null ? "no answers yet" : `${g.pct}% of ${g.total}`} />
        <ProgressBar label="🎧 Listening accuracy" value={l.right} max={l.total} detail={l.pct === null ? "no answers yet" : `${l.pct}% of ${l.total}`} />
        <ProgressBar label="📝 Last mock exam" value={lastMock?.percent ?? 0} max={100} detail={lastMock ? `${lastMock.percent}%` : "not taken yet"} />
        <div className="flex items-end">
          <Link href="/quick" className="btn btn-primary w-full">
            ⚡ Quick 5-minute drill (your weakest areas)
          </Link>
        </div>
      </section>

      <section className="card">
        <h2 className="mb-2 text-lg font-bold">Tonight&apos;s Plan (Asia/Shanghai)</h2>
        <ol className="-mx-2 divide-y divide-slate-100 dark:divide-slate-800">
          {PLAN.map((b) => {
            const current = b.from.includes(":") && mins >= toMin(b.from) && mins < toMin(b.to);
            const morning = b.from === "Morning" && mins >= 5 * 60 && mins < 12 * 60;
            const on = current || morning;
            return (
              <li
                key={b.block}
                className={`flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded-lg px-2 py-2.5 ${
                  on ? "bg-red-50 shadow-[inset_3px_0_0_rgb(185_28_28)] dark:bg-red-950/50" : ""
                }`}
              >
                <span className="tnum muted w-full shrink-0 text-xs sm:w-28 sm:text-sm">
                  {b.from}–{b.to}
                </span>
                <span className="flex-1">
                  <span className="font-semibold">{b.block}</span>
                  {on && <span className="ml-2 rounded-full bg-red-700 px-1.5 py-0.5 align-middle text-[10px] font-bold tracking-wide text-white">NOW</span>}
                  <span className="muted block text-sm">{b.goal}</span>
                </span>
                <Link href={b.href} className={`btn btn-sm ${on ? "btn-primary" : ""}`}>
                  Start
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
