import fs from "node:fs";
import path from "node:path";
import type { CwIndex } from "./types";
import { resolveInside } from "./safePath";

export const COURSEWARE_DIR = () => path.join(process.cwd(), "courseware");
export const DATA_DIR = () => path.join(process.cwd(), "data");

export function readIndex(): CwIndex | null {
  const p = path.join(DATA_DIR(), "courseware-index.json");
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}

const TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".ogg": "audio/ogg",
  ".wma": "audio/x-ms-wma",
  ".mp4": "video/mp4",
};

/** Serve a file that lives inside `root`; anything else is refused. */
export function serveInside(root: string, rel: string | null, opts: { allow?: (rel: string) => boolean } = {}): Response {
  const abs = resolveInside(root, rel);
  if (!abs || !rel) return new Response("Forbidden path", { status: 403 });
  const clean = rel.replace(/\\/g, "/");
  if (opts.allow && !opts.allow(clean)) return new Response("Not in the courseware index", { status: 403 });
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return new Response("Not found", { status: 404 });
  // a symlink inside the folder must not lead outside it
  const real = fs.realpathSync(abs);
  const realRoot = fs.realpathSync(root);
  if (real !== realRoot && !real.startsWith(realRoot + path.sep)) return new Response("Forbidden path", { status: 403 });
  const type = TYPES[path.extname(abs).toLowerCase()] ?? "application/octet-stream";
  const body = fs.readFileSync(abs);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(path.basename(abs))}`,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      ...(type === "image/svg+xml" ? { "Content-Security-Policy": "sandbox" } : {}),
    },
  });
}
