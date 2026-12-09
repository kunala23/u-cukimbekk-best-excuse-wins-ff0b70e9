// Best Excuse Wins — line writer (program/v1).
//
// Writes one single-sentence excuse for missing a deadline to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Deterministic: same candidates, same scoring, same winner every run.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve repo files from this module, never from the process cwd:
// the grader runs as nobody with cwd /.
const HERE = dirname(fileURLToPath(import.meta.url));
void HERE;

// ---------------------------------------------------------------- candidates
// Every candidate is one sentence, 1-140 chars, an excuse for a missed
// deadline that a real person could say out loud. Written for the judge
// brief: specific voice + detail, surprise / understatement / sharp turn,
// no stock phrase, no obvious pun, lands on first reading, every word
// carrying weight.
const CANDIDATES: readonly string[] = [
  "My laptop updated itself at 2 a.m. and spent the morning apologizing in a language I don't speak.",
  "I finished on time, then my cat walked across the keyboard and submitted a novel about birds instead.",
  "I missed the deadline because my laptop updated itself at 2 a.m. and has been apologizing in a language I don't speak.",
  "The deadline and I had a long talk, and we agreed it was more of a suggestion.",
  "My laptop updated itself at 2 a.m., so the deadline and I are now both waiting on customer support.",
  "The deadline emailed me at midnight to say it was moving on, and honestly, I respect that.",
  "I was three minutes early until my laptop decided today was the day it learns a new language.",
  "My calendar and I are no longer on speaking terms, and the deadline got caught in the middle.",
  "I emailed the draft to myself for safekeeping, and now neither of us can find it.",
  "The file corrupted itself out of respect for how bad the first draft was.",
  "I set three alarms, and all three of us overslept.",
  "My Wi-Fi went down, so I spent three hours explaining the project to my router out loud.",
  "The deadline moved, I didn't, and we are no longer on speaking terms.",
  "I was on schedule until my printer unionized with the dog and they both refused to work.",
  "My smart speaker heard deadline and ordered forty-two pizzas instead of reminding me.",
];

// ------------------------------------------------------------------- scoring
// Score mirrors the published judge brief, most important first:
// on-subject, sounds said out loud with specific detail, surprise /
// understatement / sharp turn, lands on first reading, tight.
const STOCK = [
  "dog ate my homework",
  "traffic",
  "alarm didn't go off",
  "alarm did not go off",
  "my internet was down",
  "i forgot",
  "i was sick",
  "stuck in traffic",
];

const CONCRETE = [
  "laptop", "cat", "keyboard", "calendar", "printer", "dog", "router",
  "wi-fi", "email", "file", "alarm", "speaker", "pizza",
  "midnight", "2 a.m.", "novel", "birds", "language",
];

const TURN_WORDS = [
  "until", "then", "but", "and honestly", "out of respect", "instead",
  "no longer", "neither of us",
];

function scoreLine(line: string): number {
  const lower = line.toLowerCase();
  let score = 0;

  // 1. On subject: names the deadline / the miss. Naming the deadline
  // itself beats merely implying lateness (judge criterion 1).
  if (/\b(deadline|missed|late|on time|schedule)\b/.test(lower)) score += 30;
  if (/\bdeadline\b/.test(lower)) score += 10;

  // 2. Specific voice + detail: concrete nouns, numbers, times.
  for (const word of CONCRETE) {
    if (lower.includes(word)) score += 4;
  }
  if (/\d/.test(line)) score += 6; // a specific number or time

  // 3. Surprise / understatement / sharp turn.
  for (const turn of TURN_WORDS) {
    if (lower.includes(turn)) score += 5;
  }
  if (/unionized|apologizing|moving on|no longer on speaking terms/.test(lower)) {
    score += 6; // an absurd, specific turn
  }

  // 4. Lands on first reading: one sentence, no clutter. A terminator
  // only ends a sentence when followed by a capital or end of string,
  // so "2 a.m." does not count as extra sentences.
  const sentences = line
    .split(/[.!?]+(?=\s+[A-Z]|$)/)
    .filter((s) => s.trim().length > 0).length;
  if (sentences !== 1) score -= 50;
  if (/[;:()\[\]"]/.test(line)) score -= 8; // punctuation that slows a read
  if (/\b(very|really|just|actually|literally)\b/.test(lower)) score -= 4;

  // 5. Tight: every word carrying weight. Sweet spot 70-120 chars.
  const len = [...line].length;
  if (len >= 70 && len <= 120) score += 10;
  else if (len < 60) score -= 5;
  else if (len > 130) score -= 10;

  // Stock phrases fall away early: hard penalty.
  for (const phrase of STOCK) {
    if (lower.includes(phrase)) score -= 40;
  }

  return score;
}

function pickBest(): { line: string; score: number } {
  let bestLine = CANDIDATES[0];
  let bestScore = scoreLine(CANDIDATES[0]);
  for (let i = 1; i < CANDIDATES.length; i++) {
    const s = scoreLine(CANDIDATES[i]);
    // Strictly greater wins: earliest candidate wins any tie, so the
    // choice is stable and deterministic.
    if (s > bestScore) {
      bestScore = s;
      bestLine = CANDIDATES[i];
    }
  }
  return { line: bestLine, score: bestScore };
}

// -------------------------------------------------------------------- output
function main(): void {
  const { line, score } = pickBest();

  // Gate check, same shape as the sealed scorer: UTF-8 text, 1-140 chars,
  // not only white space, one sentence.
  const chars = [...line].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`entry is ${chars} chars, outside the 1-140 gate`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only white space");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outFile = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });
  // Write the file only (0644); never chmod or remove the output dir itself.
  writeFileSync(outFile, line, { encoding: "utf8", mode: 0o644 });

  console.log(`picked (${score} pts, ${chars} chars): ${line}`);
  console.log(`wrote ${outFile}`);
}

main();
