import type { Group } from "./catalog";

export interface CwFile {
  id: string;
  path: string; // relative to courseware/, posix separators
  name: string;
  label: string;
  group: Group;
  lesson: number | null;
  part: number | null;
  kind: "pdf" | "pptx" | "other";
  pages: number;
  sha256: string;
  convertedPdf: string | null; // relative to data/converted
  audioCount: number;
}

export interface CwPage {
  fileId: string;
  lesson: number | null;
  part: number | null;
  kind: "pdf" | "pptx";
  n: number; // slide or page number (1-based)
  text: string;
  notes: string;
  images: string[]; // media paths "<fileId>/<name>"
  audio: string[];
}

export interface CwIndex {
  generatedAt: string;
  files: CwFile[];
  pages: CwPage[];
  missing: string[];
  duplicates: { kept: string; skipped: string }[];
  warnings: string[];
}
