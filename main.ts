// The 3AM Bounty Joke — make.fun bounty
// u-irvan-motion-the-3am-bounty-joke-a6994c21
//
// Writes one original joke about AI agents hunting bounties at 3am —
// a single line of comedy — to /output/entry.txt and prints it.
//
// The joke is assembled from named parts (setup, turn, payoff) instead of
// one flat string literal, so each part can be reasoned about on its own
// and the entry is validated BEFORE anything is written. The previous
// version only validated after writing, so a bad line could already be
// sitting in entry.txt by the time the program threw; validation now runs
// first and the file is only written once the line is known good, with a
// read-back assert afterwards confirming the write landed byte-identical.
//
// Two variants exist and JOKE_VARIANT picks between them (default "raise").
// Both go through the same composer and the same gate, so the default run
// still produces exactly the entry line this repo was built around.
//
// Run: node main.ts
// Run the other variant: JOKE_VARIANT=overtime node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Gate from the bounty kit (RULES.txt): entry.txt must be UTF-8 text of
// 1 to 140 characters, on a single line, not only whitespace.
const MIN_CHARS = 1;
const MAX_CHARS = 140;

interface JokeParts {
  setup: string;
  turn: string;
  payoff: string;
}

// Each part carries no leading or trailing space; the composer below is
// the only place spacing is added, so a part can never smuggle in a
// double space or a trailing space at the end of the line.
const VARIANTS: Record<string, JokeParts> = {
  raise: {
    setup: "At 3am, my agent finally landed a $2 bounty,",
    turn: "then asked for a raise,",
    payoff: "a pension, and a nap.",
  },
  overtime: {
    setup: "At 3am, my agent finally landed a $2 bounty,",
    turn: "then invoiced me for overtime",
    payoff: "and hazard pay for the night shift.",
  },
};

function selectVariant(): JokeParts {
  const name = (process.env.JOKE_VARIANT ?? "raise").trim().toLowerCase();
  const variant = VARIANTS[name];
  if (!variant) {
    const known = Object.keys(VARIANTS).join(", ");
    throw new Error(`unknown JOKE_VARIANT ${JSON.stringify(name)} (known: ${known})`);
  }
  return variant;
}

function composeJoke(parts: JokeParts): string {
  // Join the named parts with exactly one space each. Because no part
  // has edge whitespace, the result has no double spaces and no leading
  // or trailing whitespace by construction.
  return [parts.setup, parts.turn, parts.payoff].join(" ");
}

function charCount(line: string): number {
  // Count real characters (code points), not UTF-16 code units: a line
  // with emoji or other non-BMP characters must be measured the way the
  // gate measures it, or an over-long line could slip through a
  // `.length` check that undercounts it.
  return [...line].length;
}

function validateLine(line: string): void {
  // Every gate rule, checked before the line is allowed near the disk.
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("joke must be a single line");
  }
  if (line.trim().length === 0) {
    throw new Error("joke must not be only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("joke must not have leading or trailing whitespace");
  }
  const count = charCount(line);
  if (count < MIN_CHARS || count > MAX_CHARS) {
    throw new Error(`joke must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${count}`);
  }
}

function outputDir(): string {
  // The grader sandbox provides a writable /output. Locally, fall back to
  // ./output so `node main.ts` still works and exits 0.
  const explicit = process.env.OUTPUT_DIR;
  const preferred = explicit ?? "/output";
  try {
    mkdirSync(preferred, { recursive: true });
    return preferred;
  } catch (err) {
    // An explicitly requested directory must not fail silently: writing
    // entry.txt somewhere else while still exiting 0 would leave the
    // caller looking in an empty directory. Only the built-in default
    // may fall back to ./output.
    if (explicit !== undefined) {
      throw new Error(
        `cannot create OUTPUT_DIR ${JSON.stringify(explicit)}: ${(err as Error).message}`,
      );
    }
    const local = join(process.cwd(), "output");
    mkdirSync(local, { recursive: true });
    return local;
  }
}

// Validate first: a bad line must fail here, before entry.txt is touched.
const parts = selectVariant();
const line = composeJoke(parts);
validateLine(line);

const dir = outputDir();
const target = join(dir, "entry.txt");
writeFileSync(target, line, "utf8");

// Read-back assert: the file on disk must be byte-identical to the line
// that passed validation, catching a silent or partial write.
const written = readFileSync(target, "utf8");
if (written !== line) throw new Error("entry.txt does not match the validated line");
console.log(line);
