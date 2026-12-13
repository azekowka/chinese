"use client";
import { useEffect, useState } from "react";
import { chineseVoices, onVoicesChanged, ttsSupported } from "@/lib/tts";

const DISMISS_KEY = "clc1101-voice-banner-dismissed";

export function VoiceBanner() {
  const [state, setState] = useState<"checking" | "ok" | "none" | "unsupported">("checking");
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    if (localStorage.getItem(DISMISS_KEY) === "1") setDismissed(true);
    if (!ttsSupported()) {
      setState("unsupported");
      return;
    }
    const check = () => setState(chineseVoices().length ? "ok" : "none");
    check();
    const off = onVoicesChanged(check);
    // voices load asynchronously in Chrome; give them a moment before warning
    const t = setTimeout(check, 1500);
    return () => {
      off();
      clearTimeout(t);
    };
  }, []);
  if (dismissed || state === "ok" || state === "checking") return null;
  return (
    <div className="bg-amber-50 px-3 py-1.5 text-xs leading-relaxed text-amber-900 shadow-[inset_0_1px_0_rgb(217_119_6/0.2)] sm:text-sm dark:bg-amber-950/60 dark:text-amber-100">
      <div className="mx-auto flex max-w-5xl items-center gap-2 sm:px-3">
        <p className="prose-w flex-1">
          {state === "unsupported"
            ? "This browser has no speech synthesis. Use Chrome or Safari for audio."
            : "No Chinese voice found. On Windows: Settings → Time & Language → Speech → add Chinese (Simplified). On Mac/iPhone, the voice Tingting is built in. Chrome on Android works."}
        </p>
        <button
          className="pressable -mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-amber-800 hover:bg-amber-100 dark:text-amber-200 dark:hover:bg-amber-900"
          onClick={() => {
            localStorage.setItem(DISMISS_KEY, "1");
            setDismissed(true);
          }}
          aria-label="Dismiss (until you clear site data)"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
