/** Bundle hanzi-writer stroke data for every character in the app (offline use). */
import fs from "node:fs";
import path from "node:path";
import { strokeDataChars, hanziFile } from "../src/data/strokeChars";

const src = path.join(process.cwd(), "node_modules", "hanzi-writer-data");
const out = path.join(process.cwd(), "public", "hanzi");
fs.mkdirSync(out, { recursive: true });
const chars = strokeDataChars();
const missing: string[] = [];
let copied = 0;
for (const ch of chars) {
  const from = path.join(src, `${ch}.json`);
  const to = path.join(out, hanziFile(ch));
  if (!fs.existsSync(from)) {
    missing.push(ch);
    continue;
  }
  if (!fs.existsSync(to)) {
    fs.copyFileSync(from, to);
    copied++;
  }
}
fs.writeFileSync(path.join(out, "_missing.json"), JSON.stringify(missing));
console.log(`hanzi-writer data: ${chars.length - missing.length}/${chars.length} characters bundled (${copied} new).`);
if (missing.length) console.log(`  Not in hanzi-writer-data (skipped, shown as text only): ${missing.join(" ")}`);
