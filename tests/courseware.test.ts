import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { parsePptx, detectPart, extractParagraphs } from "@/lib/courseware/parsePptx";
import { matchKnown, normalizeName, KNOWN_FILES } from "@/lib/courseware/catalog";
import { coverage } from "@/lib/coverage";
import { corpusText } from "@/data/corpus";
import { buildCoursewareSection } from "@/qa/review";
import type { CwIndex } from "@/lib/courseware/types";

const slideXml = (paras: string[]) =>
  `<?xml version="1.0"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree>${paras
    .map((t) => `<p:sp><p:txBody><a:p><a:r><a:t>${t}</a:t></a:r></a:p></p:txBody></p:sp>`)
    .join("")}</p:spTree></p:cSld></p:sld>`;

async function fixturePptx() {
  const zip = new JSZip();
  // slide10 before slide2 in presentation order would be wrong; numeric fallback must give 1,2,10
  for (const [n, paras] of [
    [1, ["Greetings Part 1", "你好"]],
    [2, ["请问,你贵姓?", "我姓王。"]],
    [10, ["Slide ten", "王朋"]],
  ] as [number, string[]][]) {
    zip.file(`ppt/slides/slide${n}.xml`, slideXml(paras));
  }
  zip.file(
    "ppt/slides/_rels/slide2.xml.rels",
    `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio" Target="../media/media1.mp3"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.png"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide1.xml"/>
<Relationship Id="rId4" Type="http://schemas.microsoft.com/office/2007/relationships/media" Target="../media/media1.mp3"/>
</Relationships>`,
  );
  zip.file("ppt/media/media1.mp3", new Uint8Array([1, 2, 3]));
  zip.file("ppt/media/image1.png", new Uint8Array([1, 2, 3]));
  zip.file("ppt/notesSlides/notesSlide1.xml", slideXml(["Teacher note: 贵 is polite", "2"]));
  return zip.generateAsync({ type: "uint8array" });
}

describe("PPTX parser", () => {
  it("orders slides numerically, maps media and notes through _rels", async () => {
    const { slides } = await parsePptx(await fixturePptx());
    expect(slides.map((s) => s.text.split("\n")[0])).toEqual(["Greetings Part 1", "请问,你贵姓?", "Slide ten"]);
    expect(slides[1].media).toEqual([
      { zipPath: "ppt/media/media1.mp3", type: "audio" },
      { zipPath: "ppt/media/image1.png", type: "image" },
    ]);
    expect(slides[1].notes).toBe("Teacher note: 贵 is polite");
    expect(detectPart(slides[0].text)).toBe(1);
  });
  it("decodes XML entities", () => expect(extractParagraphs("<a:p><a:t>A &amp; B</a:t></a:p>")).toEqual(["A & B"]));
});

describe("courseware file matching (1A)", () => {
  it("ignores case, full-width brackets and (1) suffixes", () => {
    expect(matchKnown("clc1101_L3(2)Dates_and_Time.pptx")?.label).toBe("Dates and Time Part 2");
    expect(matchKnown("Zhu Siyan_Greetings_Part2.pptx")?.label).toBe("Greetings Part 2");
    expect(matchKnown("ZHU SIYAN_FAMILY_PART1 (1).pptx")?.label).toBe("Family Part 1");
    expect(matchKnown("random.pdf")).toBeUndefined();
  });
  it("every known file normalises uniquely", () => {
    expect(new Set(KNOWN_FILES.map((k) => normalizeName(k.name))).size).toBe(KNOWN_FILES.length);
  });
});

describe("coverage", () => {
  it("marks drilled Chinese ✅ and extra Chinese ⚠️", () => {
    const index: CwIndex = {
      generatedAt: "x",
      root: "courseware",
      files: [{ id: "f1", path: "a.pptx", name: "a.pptx", kind: "pptx", group: "L1", lesson: 1, part: 1, label: "A", known: true, sha256: "", size: 0, pages: 1, audio: 0, images: 0, converted: null }],
      pages: [{ fileId: "f1", lesson: 1, part: 1, kind: "pptx", n: 1, text: "你好\n请问,你贵姓?\n长城", notes: "", images: [], audio: [] }],
      missing: [],
      warnings: [],
      duplicates: [],
    } as unknown as CwIndex;
    const rows = coverage(index, corpusText());
    const byZh = new Map(rows.map((r) => [r.zh, r.covered]));
    expect(byZh.get("你好")).toBe(true);
    expect(byZh.get("长城")).toBe(false);
  });
});

const indexPath = path.join(process.cwd(), "data", "courseware-index.json");
describe("QA 6 — courseware cross-check", () => {
  it.runIf(fs.existsSync(indexPath))("cross-check runs over the real index (results in data/courseware-review.md)", () => {
    const s = buildCoursewareSection();
    expect(s).toContain("## B. Courseware cross-check");
    expect(s).toContain("### B1.");
    expect(s).toContain("### B2.");
  });
});
