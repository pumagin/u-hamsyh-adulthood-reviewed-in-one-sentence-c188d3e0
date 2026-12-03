// Adulthood, Reviewed in One Sentence — u-hamsyh-adulthood-reviewed-in-one-sentence-c188d3e0
//
// Writes a single one-sentence product review of being an adult to
// <out>/entry.txt. The review is a fixed, hand-written line: the program
// does not generate text, it only ships the line and checks it against the
// competition gate (1-160 chars, one sentence, at most 25 words) before
// writing, so a bad line fails loudly instead of producing an invalid entry.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "One star: adulthood promised freedom, then charged me rent for a bed I only use to recover for work.";

function fail(message: string): never {
  throw new Error(`entry check failed: ${message}`);
}

function main(): void {
  const out = process.argv[2] ?? "/output";

  // Gate checks on the line itself, before anything is written.
  if (ENTRY.length < 1 || ENTRY.length > 160) {
    fail(`length ${ENTRY.length} chars is outside the 1-160 gate`);
  }
  if (ENTRY.trim().length === 0) fail("entry is only whitespace");
  if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
    fail("entry must be a single line with no line breaks");
  }
  if (ENTRY !== ENTRY.trim()) fail("entry has leading or trailing whitespace");
  if (/\s{2,}/.test(ENTRY)) fail("entry contains a run of two or more spaces");
  const words = ENTRY.split(/\s+/).filter((w) => w.length > 0);
  if (words.length > 25) {
    fail(`word count ${words.length} exceeds the 25-word limit`);
  }
  const sentences = ENTRY.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length !== 1) {
    fail(`expected exactly one sentence, found ${sentences.length}`);
  }

  // Never remove the output directory itself: the grader mounts it as a
  // volume, and removing a mount point throws EBUSY. Clear only its children.
  mkdirSync(out, { recursive: true });
  for (const child of readdirSync(out)) {
    rmSync(join(out, child), { recursive: true, force: true });
  }

  writeFileSync(join(out, "entry.txt"), ENTRY, "utf8");
  // Read-back verify: the file on disk must be byte-for-byte the checked line.
  const written = readFileSync(join(out, "entry.txt"), "utf8");
  if (written !== ENTRY) {
    fail("entry.txt on disk does not match the checked line");
  }
  console.log(`wrote ${ENTRY.length} chars, ${words.length} words to ${join(out, "entry.txt")}`);
}

main();
