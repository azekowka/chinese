"use client";
import { useEffect, useRef, useState } from "react";
import { exportProgress, importProgress, resetProgress, setSettings, useSettings } from "@/lib/store";
import { chineseVoices, onVoicesChanged, speak } from "@/lib/tts";

export default function SettingsPage() {
  const s = useSettings();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const load = () => setVoices(chineseVoices());
    load();
    return onVoicesChanged(load);
  }, []);
  const download = () => {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `clc1101-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="space-y-4">
      <h1 className="page">⚙️ Settings</h1>
      <section className="card space-y-3">
        <h2 className="font-bold">🔊 Voice</h2>
        <label className="block">
          Speech rate: <b>{s.rate.toFixed(2)}</b>
          <input
            type="range"
            min={0.5}
            max={1.1}
            step={0.05}
            value={s.rate}
            onChange={(e) => setSettings({ rate: Number(e.target.value) })}
            className="mt-1 block h-11 w-full"
          />
        </label>
        <label className="block">
          Chinese voice
          <select
            className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-600 dark:bg-slate-900"
            value={s.voiceURI ?? ""}
            onChange={(e) => setSettings({ voiceURI: e.target.value || null })}
          >
            <option value="">Automatic (best zh-CN voice)</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </label>
        <button className="btn" onClick={() => speak("你好！我是学生。")}>
          ▶️ Test: 你好！我是学生。
        </button>
      </section>
      <section className="card space-y-3">
        <h2 className="font-bold">📝 Display & exam</h2>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="h-5 w-5" checked={s.showPinyin} onChange={(e) => setSettings({ showPinyin: e.target.checked })} />
          Show pinyin by default (you can always toggle it per item)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="h-5 w-5" checked={s.theme === "dark"} onChange={(e) => setSettings({ theme: e.target.checked ? "dark" : "light" })} />
          Dark mode
        </label>
        <label className="block">
          Exam date & time (China time)
          <input
            type="datetime-local"
            className="mt-1 block min-h-11 rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-600 dark:bg-slate-900"
            value={s.examTime ?? ""}
            onChange={(e) => setSettings({ examTime: e.target.value || null })}
          />
        </label>
      </section>
      <section className="card space-y-3">
        <h2 className="font-bold">💾 Progress</h2>
        <p className="muted text-sm">Progress is stored only in this browser (localStorage). Export it to move between laptop and phone.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={download}>
            ⬇️ Export JSON
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            ⬆️ Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                importProgress(await f.text());
                setMsg("✅ Progress imported.");
              } catch (err) {
                setMsg(`❌ ${(err as Error).message}`);
              }
              e.target.value = "";
            }}
          />
          <button
            className="btn border-red-400 text-red-700 dark:text-red-300"
            onClick={() => {
              if (confirm("Reset ALL progress (cards, mistakes, writing, mock results)? Settings are kept.")) {
                resetProgress();
                setMsg("Progress reset.");
              }
            }}
          >
            🗑️ Reset progress
          </button>
        </div>
        {msg && <p>{msg}</p>}
      </section>
    </div>
  );
}
