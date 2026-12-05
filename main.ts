// Entry for the make.fun bounty "The Missing Deadline Excuse-Off":
// reads ENTRY.md, validates it against the bounty's one-sentence rule,
// and writes it to $MAKEFUN_OUTPUT_DIR/entry.txt.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// The bounty caps the excuse at one sentence, 30 words, 200 characters.
const MAX_CHARS = 200;
const MAX_WORDS = 30;

function fail(message: string): never {
  process.stderr.write(`deadline excuse: ${message}\n`);
  process.exit(1);
}

// A valid excuse is a single sentence within the caps. The file keeps one
// trailing newline; anything else inside is a second line.
function validateEntry(entry: string): string {
  const text = entry.replace(/\n$/, "");
  if (text.trim().length === 0) {
    fail("must not be only white space");
  }
  if (text.length > MAX_CHARS) {
    fail(`must be at most ${MAX_CHARS} characters, got ${text.length}`);
  }
  if (text.includes("\n")) {
    fail("must be a single line");
  }
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  if (words.length > MAX_WORDS) {
    fail(`must be at most ${MAX_WORDS} words, got ${words.length}`);
  }
  const periods = (text.match(/\./g) ?? []).length;
  if (periods !== 1 || !text.endsWith(".")) {
    fail("must be exactly one sentence");
  }
  return text;
}

const here = dirname(fileURLToPath(import.meta.url));
const entry = validateEntry(readFileSync(join(here, "ENTRY.md"), "utf8"));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry + "\n", "utf8");
process.stdout.write(entry + "\n");
