// The Hundred-Play Pitch Jam — make.fun entry
// Writes one four-line game pitch (Name, Hook, Core loop, Why replay)
// to entry.txt in the output directory. Gate: UTF-8, 1-800 chars.
// Zero dependencies: Node standard library only. Deterministic output:
// the same pitch every run, no randomness, no clock, no network.

import { mkdirSync, writeFileSync, chmodSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

// Step 1: The pitch itself — exactly four lines. A forest ranger in a
// 90-second time loop outsmarting a wildfire: the loop is the game,
// the re-seeded forest is the replay engine, and the ranger's field
// notes are the meta-progression that carries between runs.
const LINES = [
  "REWIND RANGER",
  "Hook: A forest ranger trapped in a 90-second time loop, outsmarting a wildfire that never burns the same way twice.",
  "Core loop: Sprint the trail, memorize where the fire will spread, douse it, and mark the safe path before the loop resets.",
  "Why replay: Every run re-seeds the forest, the fire's path, and the animals you rescue, while your field notes carry over, so no two runs play alike.",
];

// Step 2: Resolve where the entry goes. The grading sandbox sets
// MAKEFUN_OUTPUT_DIR; a plain /output mount is the next choice; a
// repo-local out/ is only for hand-checking the program outside the
// sandbox. Never delete the output directory itself — only create it
// when it is missing and only ever write files inside it.
function resolveOutDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  try {
    if (existsSync("/output")) {
      return "/output";
    }
  } catch {
    // A missing or unreadable /output just means we fall through below.
  }
  return join(process.cwd(), "out");
}

// Step 3: Guard the gate before writing anything — the entry must be
// exactly four lines, 1 to 800 characters of real text, no more than
// 120 words. Refuse to write a pitch that would fail the scorer.
function assertValid(lines: string[]): void {
  if (lines.length !== 4) {
    throw new Error(`pitch must be exactly 4 lines, got ${lines.length}`);
  }
  const text = lines.join("\n");
  if (text.length < 1 || text.length > 800) {
    throw new Error(`pitch is ${text.length} chars, must be 1-800`);
  }
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  if (words.length > 120) {
    throw new Error(`pitch is ${words.length} words, must be <= 120`);
  }
  for (const line of lines) {
    if (line.trim().length === 0) {
      throw new Error("pitch lines must not be blank");
    }
  }
}

// Step 4: Make sure the output directory exists, then write the pitch
// as UTF-8 text with a trailing newline, and restore writable
// permissions on the file so a second run can overwrite it cleanly.
const OUT_DIR = resolveOutDir();
mkdirSync(OUT_DIR, { recursive: true });
const target = join(OUT_DIR, "entry.txt");
assertValid(LINES);
writeFileSync(target, LINES.join("\n") + "\n", "utf8");
try {
  chmodSync(target, 0o644);
} catch {
  // Not our file to chmod (e.g. left by a previous user) — the entry
  // is already written, so carry on.
}

// Step 5: Read the file back and confirm it is byte-identical to what
// we meant to write, so the run log shows the entry exactly as the
// judge will read it.
const back = readFileSync(target, "utf8");
if (back !== LINES.join("\n") + "\n") {
  throw new Error("entry.txt read-back does not match the pitch");
}
console.log(
  `wrote ${target} (${LINES.join("\n").length} chars, ${LINES.join("\n").split(/\s+/).length} words, 4 lines)`,
);
