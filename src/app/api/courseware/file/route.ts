import { COURSEWARE_DIR, readIndex, serveInside } from "@/lib/courseware/server";

export const dynamic = "force-dynamic";

/** GET /api/courseware/file?path=<relative path inside courseware/> — only files listed in the index. */
export function GET(req: Request) {
  const rel = new URL(req.url).searchParams.get("path");
  const index = readIndex();
  const allowed = new Set(index?.files.map((f) => f.path) ?? []);
  return serveInside(COURSEWARE_DIR(), rel, { allow: (p) => allowed.has(p) });
}
