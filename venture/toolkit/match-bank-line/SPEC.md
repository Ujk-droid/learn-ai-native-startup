# match-bank-line

Drafted by Claude, reviewed by me. All data is made up.

## Input
- Bank line: `amount` (positive finite number), `direction` (`DR` = outgoing, `CR` = incoming), `date` (ISO `YYYY-MM-DD`, UTC calendar day), `currency` (ISO code), `reference` (optional string)
- Recorded transactions list: each with `id`, `amount`, `direction`, `date` (ISO `YYYY-MM-DD`, UTC calendar day), `currency`, `reference` (optional string)
- Base business currency: `PKR`

## Output
- `matched` (with `transaction_id`)
- `no_match`
- `needs_review` (a person must check)

## Matching Rules
Normalize `reference` by trimming whitespace (`""` or whitespace-only counts as empty). Compare amounts in whole paisa (amount x 100, rounded), including split sums. Apply rules in this order:
1. If the bank line date is not a valid date, or a transaction with the same amount, direction and currency has an invalid date, return `needs_review`.
2. If the bank line `currency` is not `PKR`, return `needs_review`.
3. Build candidates: transactions with the same `amount`, `direction`, and `currency`, dated at most 3 UTC calendar days apart (before or after). If both the bank line and the transaction have a non-empty `reference` and they differ, exclude that transaction.
4. If there is exactly 1 candidate, return `matched` with its `transaction_id`.
5. If there are multiple candidates: if the bank line has a non-empty `reference` and **exactly 1** candidate has the same `reference`, return `matched` with its `transaction_id`; otherwise return `needs_review`.
6. If there are no candidates: if two `PKR` transactions with the same `direction`, each within 3 UTC calendar days of the bank line, sum to the bank line `amount`, return `needs_review`; otherwise return `no_match`.

## Cases
1. Exact match: `DR 500 PKR`, same date, same reference -> `matched`
2. No match: `DR 700 PKR`, no transaction of 700 and no two that add up to it -> `no_match`
3. Two candidates, no reference: two `DR 500 PKR` within 3 days -> `needs_review`
4. Split payment: `DR 1,000 PKR`, records have `DR 600` and `DR 400` -> `needs_review`
5. Refund / direction mismatch: `CR 500 PKR`, only `DR 500 PKR` exists -> `no_match`
6. Foreign currency: `DR 100 USD` -> `needs_review`
7. Date boundary: 3 days apart -> `matched`; 4 days apart -> `no_match`
8. Reference tie-break: two `DR 500 PKR` candidates (one has no reference), only one has the bank line's reference -> `matched` (that `id`)
9. Empty list, `PKR` bank line -> `no_match`
10. Transaction date "" -> `needs_review`
11. DR 0.30 PKR, records 0.10 and 0.20 -> `needs_review`

## Out of Scope
- FX conversion or multi-currency netting
- Stateful deduplication / already-reconciled transaction tracking
- 3+ way split sums or partial settlements
