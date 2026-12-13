"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { setSettings, useSettings } from "@/lib/store";
import { VoiceBanner } from "./VoiceBanner";

export const MODULES = [
  { href: "/", label: "🏠 Home" },
  { href: "/writing", label: "✍️ Writing" },
  { href: "/flashcards", label: "🃏 Cards" },
  { href: "/grammar", label: "🧩 Grammar" },
  { href: "/listening", label: "🎧 Listening" },
  { href: "/pinyin", label: "🔤 Pinyin" },
  { href: "/reading", label: "📖 Reading" },
  { href: "/mock", label: "📝 Mock" },
  { href: "/oral", label: "🗣️ Oral" },
  { href: "/mistakes", label: "❌ Mistakes" },
  { href: "/traps", label: "📋 Traps" },
  { href: "/courseware", label: "📚 Courseware" },
  { href: "/search", label: "🔎 Search" },
  { href: "/coverage", label: "✅ Coverage" },
  { href: "/settings", label: "⚙️ Settings" },
  { href: "/help", label: "❓ Help" },
];

const LESSON_FILTERS = [
  { key: "1", label: "L1" },
  { key: "2", label: "L2" },
  { key: "3", label: "L3" },
  { key: "4", label: "L4" },
  { key: "5", label: "L5" },
];

export function Nav() {
  const path = usePathname();
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", settings.theme === "dark");
  }, [settings.theme]);
  useEffect(() => setOpen(false), [path]);
  const toggleLesson = (k: string) => {
    const cur = settings.lessons;
    setSettings({ lessons: cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k].sort() });
  };
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-3 py-2 sm:flex-nowrap sm:px-6">
        <Link href="/" className="mr-auto whitespace-nowrap sm:mr-1 text-base font-bold text-red-700 dark:text-red-400">
          CLC1101 <span className="zh">期末</span>
        </Link>
        <div className="order-last flex w-full items-center gap-1 sm:order-none sm:w-auto sm:flex-1">
          <span className="muted shrink-0 text-xs">Lessons:</span>
          {LESSON_FILTERS.map((l) => (
            <button
              key={l.key}
              onClick={() => toggleLesson(l.key)}
              aria-pressed={settings.lessons.includes(l.key)}
              className={`min-h-11 min-w-11 flex-1 rounded-md border px-2 text-sm font-semibold sm:min-h-9 sm:min-w-9 sm:flex-none sm:text-xs ${
                settings.lessons.includes(l.key)
                  ? "border-red-700 bg-red-700 text-white"
                  : "border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-300"
              }`}
              title="Lesson filter (none selected = all lessons)"
            >
              {l.label}
            </button>
          ))}
        </div>
        <button
          className="btn btn-sm"
          onClick={() => setSettings({ theme: settings.theme === "dark" ? "light" : "dark" })}
          aria-label="Toggle dark mode"
        >
          {settings.theme === "dark" ? "☀️" : "🌙"}
        </button>
        <button className="btn btn-sm" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
          ☰ Menu
        </button>
      </div>
      {open && (
        <nav className="mx-auto grid max-w-5xl grid-cols-2 gap-1 px-3 pb-3 sm:grid-cols-4 sm:px-6">
          {MODULES.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={`flex min-h-11 items-center rounded-lg px-3 text-sm ${
                path === m.href ? "bg-red-50 font-semibold text-red-800 dark:bg-red-950 dark:text-red-200" : "hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {m.label}
            </Link>
          ))}
        </nav>
      )}
      <VoiceBanner />
    </header>
  );
}
