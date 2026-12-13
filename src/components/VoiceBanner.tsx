"use client";
import { useEffect, useState } from "react";
import { chineseVoices, onVoicesChanged, ttsSupported } from "@/lib/tts";

export function VoiceBanner() {
  const [state, setState] = useState<"checking" | "ok" | "none" | "unsupported">("checking");
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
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
    <div className="border-t border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
      <div className="mx-auto flex max-w-5xl items-start gap-2">
        <p className="flex-1">
          {state === "unsupported"
            ? "This browser has no speech synthesis. Use Chrome or Safari for audio."
            : "No Chinese voice found. On Windows: Settings → Time & Language → Speech → add Chinese (Simplified). On Mac/iPhone, the voice Tingting is built in. Chrome on Android works."}
        </p>
        <button className="btn btn-sm" onClick={() => setDismissed(true)}>
          ✕
        </button>
      </div>
    </div>
  );
}
