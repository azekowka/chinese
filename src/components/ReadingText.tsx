"use client";
import { useState } from "react";
import { segment, pinyinFor } from "@/data/dictionary";
import { useSettings } from "@/lib/store";
import { speak } from "@/lib/tts";

/** Hanzi with tap-a-word popups (pinyin + meaning from the course vocabulary) and per-sentence pinyin toggles. */
export function ReadingText({ text, size = "text-2xl" }: { text: string; size?: string }) {
  const settings = useSettings();
  const sentences = text.match(/[^。!?！？]+[。!?！？]?/gu) ?? [text];
  return (
    <div className="space-y-2">
      {sentences.map((s, k) => (
        <Sentence key={k} s={s} size={size} defaultPinyin={settings.showPinyin} />
      ))}
    </div>
  );
}

function Sentence({ s, size, defaultPinyin }: { s: string; size: string; defaultPinyin: boolean }) {
  const [py, setPy] = useState(defaultPinyin);
  const [pop, setPop] = useState<number | null>(null);
  const segs = segment(s);
  return (
    <div className="flex items-start gap-2">
      <div className="flex-1">
        <p className={`zh ${size} leading-loose`}>
          {segs.map((g, k) =>
            g.entry ? (
              <span key={k} className="relative">
                <button
                  className={`rounded px-0.5 hover:bg-amber-100 dark:hover:bg-amber-900 ${pop === k ? "bg-amber-100 dark:bg-amber-900" : ""}`}
                  onClick={() => setPop(pop === k ? null : k)}
                >
                  {g.text}
                </button>
                {pop === k && (
                  <span className="absolute left-0 top-full z-20 mt-1 w-max max-w-60 rounded-lg border border-slate-200 bg-white p-2 text-left font-sans text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
                    <span className="block font-semibold">{g.entry.pinyin}</span>
                    <span className="block">{g.entry.meaning}</span>
                    <span className="muted block text-xs">{g.entry.source}</span>
                  </span>
                )}
              </span>
            ) : (
              <span key={k}>{g.text}</span>
            ),
          )}
        </p>
        {py && <p className="text-sm text-slate-600 dark:text-slate-300">{pinyinFor(s)}</p>}
      </div>
      <button className="btn btn-sm" onClick={() => setPy(!py)} title="Toggle pinyin">
        {py ? "hide" : "pīn"}
      </button>
      <button className="btn btn-sm" onClick={() => speak(s)} aria-label="Play sentence">
        🔊
      </button>
    </div>
  );
}
