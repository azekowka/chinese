import path from "node:path";
import { DATA_DIR, serveInside } from "@/lib/courseware/server";

export const dynamic = "force-dynamic";

/** GET /api/courseware/media?p=<fileId>/<name> — media extracted by npm run ingest. */
export function GET(req: Request) {
  const rel = new URL(req.url).searchParams.get("p");
  return serveInside(path.join(DATA_DIR(), "media"), rel);
}
