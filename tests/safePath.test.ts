import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resolveInside } from "@/lib/courseware/safePath";
import { serveInside } from "@/lib/courseware/server";
import { GET as fileGET } from "@/app/api/courseware/file/route";
import { GET as convertedGET } from "@/app/api/courseware/converted/route";
import { GET as mediaGET } from "@/app/api/courseware/media/route";

let root: string;
beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "cw-"));
  fs.mkdirSync(path.join(root, "Lesson 1"));
  fs.writeFileSync(path.join(root, "Lesson 1", "a.pdf"), "%PDF-1.4");
  fs.writeFileSync(path.join(root, "..", path.basename(root) + "-secret.txt"), "secret");
  try {
    fs.symlinkSync("/etc/hostname", path.join(root, "link.txt"));
  } catch {
    /* symlinks may be unavailable */
  }
});
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

describe("QA 7 — courseware route refuses paths outside courseware/", () => {
  it.each(["../package.json", "..\\package.json", "Lesson 1/../../x", "/etc/passwd", "C:/Windows/win.ini", "a\0b", "", "Lesson 1/%2e%2e/x/.."])(
    "resolveInside rejects %j",
    (p) => expect(resolveInside(root, p)).toBeNull(),
  );
  it("accepts a normal file", () => expect(resolveInside(root, "Lesson 1/a.pdf")).toBe(path.join(root, "Lesson 1", "a.pdf")));
  it("serves a file inside", async () => {
    const r = serveInside(root, "Lesson 1/a.pdf");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toBe("application/pdf");
  });
  it("refuses an escape", () => expect(serveInside(root, `../${path.basename(root)}-secret.txt`).status).toBe(403));
  it("refuses a symlink that leads outside", () => {
    if (!fs.existsSync(path.join(root, "link.txt"))) return;
    expect(serveInside(root, "link.txt").status).toBe(403);
  });
  it("refuses files not in the allow-list", () => expect(serveInside(root, "Lesson 1/a.pdf", { allow: () => false }).status).toBe(403));
  it("route handlers refuse traversal", () => {
    const u = (q: string) => new Request(`http://localhost/api/x?${q}`);
    expect(fileGET(u("path=../package.json")).status).toBe(403);
    expect(fileGET(u("path=package.json")).status).toBe(403); // not in the index
    expect(fileGET(u("path=%2Fetc%2Fpasswd")).status).toBe(403);
    expect(convertedGET(u("f=../../package.json")).status).toBe(403);
    expect(convertedGET(u("f=..%2Fx.pdf")).status).toBe(403);
    expect(mediaGET(u("p=../../package.json")).status).toBe(403);
  });
});
