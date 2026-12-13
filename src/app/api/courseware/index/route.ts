import { readIndex } from "@/lib/courseware/server";

export const dynamic = "force-dynamic";

export function GET() {
  const index = readIndex();
  if (!index) return Response.json({ missingIndex: true });
  return Response.json(index);
}
