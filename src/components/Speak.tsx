"use client";
import { speak, speakDialogue, playUrl } from "@/lib/tts";

export function Speak({
  text,
  lines,
  rate,
  label,
  className = "",
  audioUrl,
}: {
  text?: string;
  lines?: { speaker: "A" | "B"; zh: string }[];
  rate?: number;
  label?: string;
  className?: string;
  audioUrl?: string | null;
}) {
  return (
    <button
      type="button"
      className={`btn btn-sm no-print ${className}`}
      onClick={(e) => {
        e.stopPropagation();
        if (audioUrl) playUrl(audioUrl);
        else if (lines) speakDialogue(lines);
        else if (text) speak(text, rate ? { rate } : {});
      }}
      aria-label={label ?? "Play audio"}
      title={audioUrl ? "🎙️ teacher audio" : "Play (text-to-speech)"}
    >
      {audioUrl ? "🎙️" : "🔊"}
      {label ? <span>{label}</span> : null}
    </button>
  );
}
