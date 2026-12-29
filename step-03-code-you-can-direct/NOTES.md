# Step 3 Notes: Code You Can Direct

**Done when** `match.test.ts` (written before `match.ts`) passes unmodified, and `REVIEW.md` records at least one real mistake caught in `match.ts`.

## What I did
- Learned the TypeScript basics in the tiny worker: types, functions, `async`/`await`, `import`/`export`, and Vitest tests.
- Reviewed `SPEC.md` for `match-bank-line` (drafted by Claude), checking edge cases, tolerances, and failure modes before locking tests.
- Tests drafted by Claude from SPEC.md and committed before any code; I read them.

## Gilsdorf grades and evidence

| Round | Clear | Specific | Honest | Evidence |
| --- | ---: | ---: | ---: | --- |
| 1 (Initial `SPEC.md`) | /10 | /10 | /10 | |
| 2 (Post-review revision) | /10 | /10 | /10 | |

## Practice questions
- Practice: __ / 10
- Missed (domains):

## What I would do differently
- Lock ambiguous matching rules (rounding, duplicates, partial references, currency/date windows) in `SPEC.md` before generating any implementation code.
- Add adversarial fixtures to `match.test.ts` early so the first `match.ts` draft is forced to surface real bugs for `REVIEW.md`.

## Reflection
1. What I learned: how TypeScript gives us type safety. I already know this well, including Zod.
2. What was hard and how I got past it: nothing was really hard in this part.
3. What I will learn next on my own: I want to get busy building and take my TechExaVision to a good international level.
