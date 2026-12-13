import path from "node:path";
import { DATA_DIR, serveInside } from "@/lib/courseware/server";

export const dynamic = "force-dynamic";

/** GET /api/courseware/converted?f=<fileId>.pdf — PPTX converted by LibreOffice during ingest. */
export function GET(req: Request) {
  const rel = new URL(req.url).searchParams.get("f");
  if (rel && !/^[^/\\]+\.pdf$/.test(rel)) return new Response("Forbidden path", { status: 403 });
  return serveInside(path.join(DATA_DIR(), "converted"), rel);
}
