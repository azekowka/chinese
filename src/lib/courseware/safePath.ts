import path from "node:path";

/**
 * Resolve a user-supplied relative path inside `root`. Returns null for
 * anything that escapes the root (.., absolute paths, NUL bytes, drive letters).
 */
export function resolveInside(root: string, rel: string | null | undefined): string | null {
  if (!rel || typeof rel !== "string") return null;
  if (rel.includes("\0")) return null;
  const clean = rel.replace(/\\/g, "/");
  if (clean.startsWith("/") || /^[a-zA-Z]:/.test(clean)) return null;
  if (clean.split("/").some((seg) => seg === "..")) return null;
  const rootAbs = path.resolve(root);
  const abs = path.resolve(rootAbs, clean);
  if (abs !== rootAbs && !abs.startsWith(rootAbs + path.sep)) return null;
  return abs;
}
