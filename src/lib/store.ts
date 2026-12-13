"use client";
/** All progress lives in localStorage under one key. */
import { useSyncExternalStore } from "react";
import type { Question } from "./questions";

export interface Settings {
  rate: number;
  showPinyin: boolean;
  examTime: string | null; // ISO string
  theme: "light" | "dark";
  lessons: string[]; // lesson filter: "1".."5","pinyin","chars"; empty = all
  voiceURI: string | null;
}

export interface WritingProgress {
  recallPasses: number[]; // timestamps of recall attempts with 0–1 mistakes
  lastMistakes: number | null;
  paper: { ok: number; bad: number };
}

export interface CardState {
  box: number; // 1–5
  due: number;
  seen: number;
  right: number;
  wrong: number;
}

export interface MistakeRecord {
  key: string;
  module: string;
  question: Question;
  count: number;
  lastAt: number;
}

export interface MockResult {
  at: number;
  percent: number;
  sections: { name: string; right: number; total: number }[];
}

export interface Profile {
  surname: string;
  fullname: string;
  namePinyin: string; // optional pinyin for a Chinese name: "surname | full name"
  surnamePinyin: string;
  nationality: string;
  familyCount: string;
  parents: { 爸爸: boolean; 妈妈: boolean };
  siblings: Record<"哥哥" | "姐姐" | "弟弟" | "妹妹", number>;
  fatherJob: string;
  motherJob: string;
  month: string;
  day: string;
  age: string;
  hobby1: string;
  hobby2: string;
  drink: string;
}

export interface CustomCard {
  id: string;
  word: string;
  pinyin: string;
  meaning: string;
  needsChecking: boolean;
  source: string;
}

export interface Progress {
  version: 1;
  settings: Settings;
  writing: Record<string, WritingProgress>;
  cards: Record<string, CardState>;
  stats: Record<string, { right: number; wrong: number }>;
  mistakes: Record<string, MistakeRecord>;
  mocks: MockResult[];
  profile: Profile | null;
  customCards: CustomCard[];
}

const KEY = "clc1101-trainer-v1";

export const DEFAULT_PROGRESS: Progress = {
  version: 1,
  settings: { rate: 0.8, showPinyin: false, examTime: null, theme: "light", lessons: [], voiceURI: null },
  writing: {},
  cards: {},
  stats: {},
  mistakes: {},
  mocks: [],
  profile: null,
  customCards: [],
};

let state: Progress = DEFAULT_PROGRESS;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { ...DEFAULT_PROGRESS, ...parsed, settings: { ...DEFAULT_PROGRESS.settings, ...(parsed.settings ?? {}) } };
    }
  } catch {
    state = DEFAULT_PROGRESS;
  }
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep in memory */
  }
}

export function getProgress(): Progress {
  load();
  return state;
}

export function update(fn: (p: Progress) => Progress | void) {
  load();
  const draft = structuredClone(state);
  const res = fn(draft);
  state = res ?? draft;
  save();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    subscribe,
    () => getProgress(),
    () => DEFAULT_PROGRESS,
  );
}

export function useSettings(): Settings {
  return useProgress().settings;
}

export function setSettings(patch: Partial<Settings>) {
  update((p) => {
    p.settings = { ...p.settings, ...patch };
  });
}

// ---------- recording answers ----------

export function recordAnswer(module: string, q: Question, correct: boolean) {
  update((p) => {
    const s = (p.stats[module] ??= { right: 0, wrong: 0 });
    if (correct) s.right++;
    else s.wrong++;
    const key = q.id;
    if (!correct) {
      const m = p.mistakes[key];
      p.mistakes[key] = { key, module, question: q, count: (m?.count ?? 0) + 1, lastAt: Date.now() };
    }
  });
}

/** Called when a question is answered correctly inside the Mistakes deck. */
export function clearMistake(key: string) {
  update((p) => {
    delete p.mistakes[key];
  });
}

export function accuracy(p: Progress, modules: string[]): { right: number; total: number; pct: number | null } {
  let right = 0;
  let total = 0;
  for (const m of modules) {
    const s = p.stats[m];
    if (s) {
      right += s.right;
      total += s.right + s.wrong;
    }
  }
  return { right, total, pct: total ? Math.round((right / total) * 100) : null };
}

// ---------- writing ----------

export const MASTERY_GAP_MS = 10 * 60 * 1000;

export function writingMastered(w: WritingProgress | undefined): boolean {
  if (!w) return false;
  const t = [...w.recallPasses].sort((a, b) => a - b);
  // two recall passes (0–1 mistakes) on separate occasions (≥ 10 min apart)
  return t.length >= 2 && t[t.length - 1] - t[0] >= MASTERY_GAP_MS;
}

export function recordRecall(char: string, mistakes: number) {
  update((p) => {
    const w = (p.writing[char] ??= { recallPasses: [], lastMistakes: null, paper: { ok: 0, bad: 0 } });
    w.lastMistakes = mistakes;
    if (mistakes <= 1) w.recallPasses.push(Date.now());
  });
}

export function recordPaper(char: string, ok: boolean) {
  update((p) => {
    const w = (p.writing[char] ??= { recallPasses: [], lastMistakes: null, paper: { ok: 0, bad: 0 } });
    if (ok) w.paper.ok++;
    else w.paper.bad++;
  });
}

export function exportProgress(): string {
  return JSON.stringify(getProgress(), null, 2);
}

export function importProgress(json: string) {
  const parsed = JSON.parse(json);
  if (!parsed || parsed.version !== 1) throw new Error("Not a CLC1101 trainer progress file");
  update(() => ({ ...DEFAULT_PROGRESS, ...parsed }));
}

export function resetProgress() {
  update((p) => ({ ...DEFAULT_PROGRESS, settings: p.settings }));
}
