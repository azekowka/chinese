"use client";
/** Web Speech API wrapper: zh-CN voices, rate from settings, dialogue with two pitches. */
import { getProgress } from "./store";

let voicesCache: SpeechSynthesisVoice[] = [];

export function ttsSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function chineseVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported()) return [];
  voicesCache = window.speechSynthesis.getVoices();
  const zh = voicesCache.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("zh"));
  // zh-CN first
  return zh.sort((a, b) => Number(b.lang.toLowerCase().includes("cn")) - Number(a.lang.toLowerCase().includes("cn")));
}

export function onVoicesChanged(cb: () => void): () => void {
  if (!ttsSupported()) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", cb);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", cb);
}

function pickVoice(alt = false): SpeechSynthesisVoice | undefined {
  const zh = chineseVoices();
  const pref = getProgress().settings.voiceURI;
  const chosen = zh.find((v) => v.voiceURI === pref) ?? zh[0];
  if (alt) return zh.find((v) => v !== chosen && v.lang.toLowerCase().includes("cn")) ?? chosen;
  return chosen;
}

export interface SpeakOpts {
  rate?: number;
  pitch?: number;
  alt?: boolean;
  onEnd?: () => void;
}

export function speak(text: string, opts: SpeakOpts = {}) {
  if (!ttsSupported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  queue(text, opts);
}

function queue(text: string, opts: SpeakOpts = {}) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  const v = pickVoice(opts.alt);
  if (v) u.voice = v;
  u.rate = opts.rate ?? getProgress().settings.rate;
  u.pitch = opts.pitch ?? 1;
  if (opts.onEnd) u.onend = opts.onEnd;
  window.speechSynthesis.speak(u);
}

/** Two speakers: B uses a second Chinese voice if one exists, otherwise a higher pitch. */
export function speakDialogue(lines: { speaker: "A" | "B"; zh: string }[], onEnd?: () => void) {
  if (!ttsSupported()) return;
  window.speechSynthesis.cancel();
  const zh = chineseVoices();
  const twoVoices = zh.filter((v) => v.lang.toLowerCase().includes("cn")).length > 1;
  lines.forEach((l, i) => {
    const last = i === lines.length - 1;
    queue(l.zh, {
      alt: l.speaker === "B" && twoVoices,
      pitch: l.speaker === "B" && !twoVoices ? 1.35 : 1,
      onEnd: last ? onEnd : undefined,
    });
    // a short pause between lines
    if (!last) queue("，", { rate: 1 });
  });
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

/** Play an audio file (teacher recording) instead of TTS. */
export function playUrl(url: string) {
  stopSpeaking();
  const a = new Audio(url);
  void a.play();
  return a;
}
