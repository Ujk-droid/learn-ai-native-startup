# REVIEW: match-bank-line

Review of `match.ts` against `SPEC.md` on 2026-12-29. Only checks actually run are reported: `npm test` (Vitest), `npm run typecheck` (`tsc`), git history/diffs, reading `match.ts`, and a read-only `node` one-liner (not saved to `match.test.ts`) for inputs without tests. Domain rules are a draft for a toolkit exercise, not signed off by a qualified accountant.

## Review checklist (the five questions from the Step 3 README)

### 1. Does the code do only what the spec says?

Yes, for the inputs covered by `SPEC.md` rules 1–6 and the paisa normalization rule. Checked by reading `match.ts` against the rules in order:

- Normalization: references are trimmed (`normRef`); amounts are compared in whole paisa via `toPaisa` (`Math.round(amount * 100)`) for rule 1's same-amount check, rule 3's candidate amount match, and rule 6's split sums (integer paisa summed, then compared to `linePaisa`).
- Rule 1: `isValidDate` checks `YYYY-MM-DD` shape and a UTC round-trip (`2026-02-30` fails the round-trip). Returns `needs_review` if the bank line date is invalid or a transaction with the same amount (in whole paisa), `direction` and `currency` has an invalid date, before any other rule.
- Rule 2: non-`PKR` bank line currency returns `needs_review` (no FX conversion).
- Rule 3: candidate filter requires equal whole-paisa amounts, equal `direction` and `currency` and `daysApart(...) <= 3` (computed from UTC midnight ms over `86_400_000` ms/day, so month boundaries use real calendar days). A reference excludes only when both trimmed references are non-empty and differ.
- Rules 4 and 5: exactly 1 candidate returns `matched` with its `id`; more than 1 returns `matched` only when the non-empty trimmed bank reference equals exactly 1 candidate's trimmed reference, otherwise `needs_review`.
- Rule 6: when there are 0 candidates, only pairs of two distinct `PKR` transactions with the same `direction` and each within 3 days whose whole-paisa amounts sum to `linePaisa` return `needs_review`; otherwise `no_match`. No 3+-way sums (matches Out of Scope).
- Pure and synchronous: no database, network, model or stateful already-reconciled tracking (matches Out of Scope).

Verified by running: `npm test` passed 11 of 11 tests and `npm run typecheck` exited 0.

### 2. Did Claude change a test to make it pass?

No existing test was changed to make code pass. Verified with git:

- `git diff 366c1fc -- match.test.ts` shows tests 1–9 are unchanged from commit `366c1fc` (`step-03: spec and failing tests before code`, where `match.ts` was a throwing stub and all 9 tests failed); the only changes relative to `366c1fc` are appended blocks for tests 10 and 11.
- `match.ts` v1 passed tests 1–9 without editing them.
- Tests 10 and 11 were added after the code they test against already passed its earlier tests, for new rules the founder decided on during review. Both were written by the AI at the founder's explicit instruction, alongside the founder's `SPEC.md` additions (rule 1 / case 10, then the paisa normalization rule / case 11), and each failed before its `match.ts` fix.
- Commit `cd9c594` (`step-03: match.ts v1, review test 10 fails (empty date)`) saved `match.ts` v1 with test 10 failing; after the date fix only `match.ts` was modified (`git status --short`). For the paisa fix, test 11 was run and failed (`1 failed | 10 passed`) before `match.ts` was edited; after the `match.ts` edit `npm test` passed 11 of 11 and `match.test.ts` had no changes from adding test 11 (`git diff` of `match.test.ts` after the fix equalled only the test 10 + test 11 additions).

### 3. Is any case in the spec untested?

- All 11 numbered cases in `SPEC.md` have one test each in `match.test.ts`, and case 7 asserts both its 3-day (`matched`) and 4-day (`no_match`) halves. All 11 pass. Case 11 (`DR 0.30 PKR`, records `0.10` and `0.20`) now covers the paisa split-sum rule.
- Rule-level clauses still without a committed test: the **bank line** invalid-date branch of rule 1 (case 10 tests only a transaction `date: ""`) and non-empty invalid dates such as `"2026-02-30"`. A one-off `node` check returned `needs_review` for bank `date: ""` and `"2026-02-30"`, but no test in `match.test.ts` locks that in.
- Other split-pair edge cases in rule 6 beyond cases 4 and 11 are not tested in `match.test.ts`, including pairs at opposite ends of the 3-day window.

### 4. What happens with empty input, a wrong type or a huge list?

- **Empty input (tested in `match.test.ts` unless noted):** empty `transactions` list returns `no_match` (test 9); missing or empty bank `reference` skips reference exclusion (test 3 passes with `reference` unset); blank candidate `reference` with a referenced bank line is handled by rule 5 (test 8); transaction `date: ""` returns `needs_review` (test 10). Bank `date: ""` returned `needs_review` in a one-off `node` probe only.
- **Wrong type:** `tsc` (`strict`) passes, but `match.ts` has no runtime schema validation. Checked again on the final `match.ts` with a one-off `node` probe passing values outside the TypeScript types: `amount: "500"` (string) on both the bank line and the transaction returned `{"status":"matched","transaction_id":"t1"}` (`"500" * 100` coerces to a number inside `toPaisa`); `amount: NaN` returned `{"status":"no_match"}` (`Math.round(NaN)` is `NaN`, which never equals another value); `transactions: null` threw `TypeError: Cannot read properties of null (reading 'some')`. At a real tool boundary these inputs must be rejected or cleaned before calling (for example with a Zod schema).
- **Huge list:** no committed performance test. Measured once locally on the final `match.ts` with `node` `performance.now()`: 100,001 candidates with one exact match returned `matched` in about 13.6 ms (single `O(n)` filter pass, `toPaisa` per transaction); 5,000 same-day `PKR` transactions with no pair sum returned `no_match` in about 122.1 ms. The pair-sum loop is nested over all in-window `PKR` same-direction transactions and calls `toPaisa` inside the inner loop, so it is `O(k²)` in their count `k`. Timings are one local run, not a benchmark guarantee.

### 5. Is there anything you can't explain?

The code can be explained line by line: types on lines 1–14, date helpers (`utcDayMs`, `daysApart`, `isValidDate`), `normRef`, `toPaisa`, and the ordered filters/loops in `matchBankLine` (which reuses `linePaisa` for all amount comparisons).

One quirk noticed while reading the helpers (not fixed, outside realistic bookkeeping dates): `utcDayMs` uses `Date.UTC(year, ...)`, which JavaScript maps years `0`–`99` to `1900`–`1999`, while `isValidDate` uses `Date.parse`, which keeps a 4-digit year literal. For modern years (`>= 1000`) both agree; for an extreme input like line date `"0099-01-01"` and candidate date `"1999-01-01"`, both pass `isValidDate` while `utcDayMs` treats them as the same day. Left unchanged to avoid adding behaviour the spec does not ask for.

## Mistake caught

match.ts v1 matched a transaction with an empty date (NaN > 3 is false); found in review with a hint from Claude; I decided it must return needs_review; test 10 failed before the fix and passes after it.

Evidence: in v1 (`cd9c594`), `daysApart("", ...)` produced `NaN` from `Date.UTC(NaN, ...)` and the guard `daysApart(tx.date, line.date) > 3` evaluated `NaN > 3` as `false`, so `t1` stayed a candidate and was returned as `{"status":"matched","transaction_id":"t1"}` when test 10 expected `needs_review`. The fix checks `isValidDate` before the date-window math.

## Gaps

- **Open:** an invalid bank line date has no test (case 10 covers only a transaction's `date: ""`; bank `date: ""` returned `needs_review` in a one-off probe on the final code, but no unit test in `match.test.ts` protects it against regression).
- **Fixed and tested: decimal amounts (paisa) in split sums.** Earlier this was an open gap (rule 6 compared raw floats with `===`, and `0.1 + 0.2` vs `0.3` returned `no_match`). The founder decided to fix it now ("compare amounts to the paisa", recorded in `venture/docs/decision-log.md`). `SPEC.md` now states "Compare amounts in whole paisa (amount x 100, rounded), including split sums." and lists case 11 (`DR 0.30 PKR`, records `0.10` and `0.20` -> `needs_review`); `match.ts` converts amounts with `toPaisa` (`Math.round(amount * 100)`) and sums integer paisa in the split loop. Test 11 was added alone (other 10 tests untouched) and **failed before the fix** (`AssertionError: expected { status: 'no_match' } to deeply equal { status: 'needs_review' }`, `Tests 1 failed | 10 passed (11)`), then **passed after the fix** (`Tests 11 passed (11)`, `npm run typecheck` exit 0). A one-off `node` check on the final code also confirmed `0.1` + `0.2` vs `0.3` now returns `needs_review`.

Also open before Step 3 is finished: deciding whether to leave the invalid-bank-line-date test gap documented or add a test for it, runtime input validation if this function is ever called with untrusted JSON, and the O(k²) split-sum loop if candidate pools grow large. Founder's main Step 3 decision (compare amounts to the paisa) is recorded in `venture/docs/decision-log.md`.
