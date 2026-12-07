// The 3AM Bounty Joke — make.fun bounty
// u-irvan-motion-the-3am-bounty-joke-a6994c21
//
// Writes one original joke about AI agents hunting bounties at 3am —
// a single line of comedy — to /output/entry.txt and prints it.
//
// Run: node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One line, one joke. Original work, written for this entry.
const LINE =
  "At 3am, my agent finally landed a $2 bounty, then asked for a raise, a pension, and a nap.";

function outputDir(): string {
  // The grader sandbox provides a writable /output. Locally, fall back to
  // ./output so `node main.ts` still works and exits 0.
  const preferred = process.env.OUTPUT_DIR ?? "/output";
  try {
    mkdirSync(preferred, { recursive: true });
    return preferred;
  } catch {
    const local = join(process.cwd(), "output");
    mkdirSync(local, { recursive: true });
    return local;
  }
}

const dir = outputDir();
const target = join(dir, "entry.txt");
writeFileSync(target, LINE, "utf8");
// Revision v2: validate the written file against the bounty gate before
// reporting success — the gate requires UTF-8 text of 1 to 140 characters,
// not only whitespace, on a single line. v1 wrote blindly, so a bad line
// (or a bad edit to LINE later) would have passed silently; now a read-back
// assert catches a silent or partial write, an over-long line, or a stray
// newline before the entry can ever be submitted.
const written = readFileSync(target, "utf8");
if (written !== LINE) throw new Error("entry.txt does not match the validated line");
if (written.length < 1 || written.length > 140)
  throw new Error(`entry.txt must be 1-140 characters, got ${written.length}`);
if (written.includes("\n")) throw new Error("entry.txt must be a single line");
if (written.trim().length === 0) throw new Error("entry.txt must not be only whitespace");
console.log(LINE);
