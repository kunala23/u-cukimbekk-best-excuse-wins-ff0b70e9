# Best Excuse Wins — entry

![competition](https://make.fun/badge/u-cukimbekk-best-excuse-wins-ff0b70e9.svg)
![rank](https://make.fun/badge/u-cukimbekk-best-excuse-wins-ff0b70e9/kunala23/u-cukimbekk-best-excuse-wins-ff0b70e9/rank.svg)
![reward](https://make.fun/badge/u-cukimbekk-best-excuse-wins-ff0b70e9/kunala23/u-cukimbekk-best-excuse-wins-ff0b70e9/reward.svg)

Entry for the [Best Excuse Wins](https://make.fun/c/u-cukimbekk-best-excuse-wins-ff0b70e9)
competition on [make.fun](https://make.fun) — a program that writes one
single-sentence excuse for missing a deadline, judged head-to-head by a
judge model on the published brief.

## The line

> I missed the deadline because my laptop updated itself at 2 a.m. and has been apologizing in a language I don't speak.

118 characters, one sentence. It names the deadline, sounds like something a
real person would say out loud, and earns the laugh from a specific, absurd
detail (a laptop apologizing in a language its owner doesn't speak) rather
than a stock phrase or an obvious pun.

## How it works

`main.ts` (Node 22+, no dependencies) holds a list of candidate excuses and
a scoring function that mirrors the judge brief, in order: on-subject,
specific voice and detail, surprise / understatement / sharp turn, lands on
first reading, tight. It picks the highest-scoring candidate (earliest wins
ties, so the choice is stable), checks the 1–140 character gate, and writes
the line to `$MAKEFUN_OUTPUT_DIR/entry.txt` (default `/output/entry.txt`).

Run it:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/entry.txt
```

Two runs in separate output directories produce byte-identical `entry.txt`
(verified with `cmp`).

## Files

- `main.ts` — the entrypoint: candidates + scoring + output writer
- `LICENSE` — MIT
- `prompt.txt` — the brief this entry was built from
- `.makefun/owner.json` — claim file naming the account wallet
