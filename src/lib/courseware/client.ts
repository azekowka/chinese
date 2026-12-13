"use client";
import { useEffect, useState } from "react";
import type { CwIndex, CwPage, CwFile } from "./types";
import { hanOnly } from "../pinyin";

let cache: Promise<CwIndex | null> | null = null;

export function loadIndex(): Promise<CwIndex | null> {
  if (!cache)
    cache = fetch("/api/courseware/index")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (j && j.files ? (j as CwIndex) : null))
      .catch(() => null);
  return cache;
}

export function useCourseware(): { index: CwIndex | null; loading: boolean } {
  const [index, setIndex] = useState<CwIndex | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    loadIndex().then((i) => {
      if (alive) {
        setIndex(i);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, []);
  return { index, loading };
}

export interface SourceHit {
  file: CwFile;
  page: CwPage;
  exact: boolean;
}

/** Slides/pages whose text contains the Chinese (punctuation/whitespace ignored). */
export function findSources(index: CwIndex, zh: string, lesson?: number | null): SourceHit[] {
  const target = hanOnly(zh);
  if (!target) return [];
  const files = new Map(index.files.map((f) => [f.id, f]));
  const hits: SourceHit[] = [];
  for (const p of index.pages) {
    const t = hanOnly(`${p.text}${p.notes}`);
    if (t.includes(target)) hits.push({ file: files.get(p.fileId)!, page: p, exact: true });
  }
  // fall back: the longest half of a long sentence
  if (!hits.length && target.length >= 6) {
    const half = target.slice(0, Math.ceil(target.length / 2));
    for (const p of index.pages) if (hanOnly(p.text).includes(half)) hits.push({ file: files.get(p.fileId)!, page: p, exact: false });
  }
  // course slides before review sheets, the item's own lesson first
  const rank = (h: SourceHit) => (lesson && h.page.lesson === lesson ? 0 : 1) * 10 + (h.file.kind === "pptx" ? 0 : h.file.group === "review" ? 2 : 1);
  return hits.sort((a, b) => rank(a) - rank(b)).slice(0, 12);
}

export function slideHref(fileId: string, n: number) {
  return `/courseware/view?file=${encodeURIComponent(fileId)}&n=${n}`;
}

/** A teacher recording for this Chinese: a slide whose Chinese is (almost) just this item and has audio. */
export function teacherAudio(index: CwIndex | null, zh: string): string | null {
  if (!index) return null;
  const target = hanOnly(zh);
  if (!target) return null;
  for (const p of index.pages) {
    if (!p.audio.length) continue;
    const t = hanOnly(p.text);
    if (t.includes(target) && t.length <= target.length + 4 && p.audio.length === 1) return `/api/courseware/media?p=${encodeURIComponent(p.audio[0])}`;
  }
  return null;
}
