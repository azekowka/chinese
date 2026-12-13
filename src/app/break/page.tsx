"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function BreakPage() {
  const [left, setLeft] = useState(15 * 60);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  return (
    <div className="card mx-auto max-w-md text-center">
      <h1 className="text-2xl font-bold">☕ Break</h1>
      <p className="my-6 text-6xl font-bold tabular-nums">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </p>
      <p className="muted">Stand up, drink water, look at something far away. No phone scrolling!</p>
      <div className="mt-4 flex justify-center gap-2">
        <button className="btn" onClick={() => setRunning((r) => !r)}>
          {running ? "Pause" : "Resume"}
        </button>
        <button className="btn" onClick={() => setLeft(15 * 60)}>
          Reset
        </button>
        <Link className="btn btn-primary" href="/flashcards">
          Next: 🃏 Reading recognition
        </Link>
      </div>
      {left === 0 && <p className="mt-4 text-lg font-semibold text-red-700">Break over — back to work! 💪</p>}
    </div>
  );
}
