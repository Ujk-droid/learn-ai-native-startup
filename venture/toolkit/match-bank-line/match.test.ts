import { describe, expect, it } from "vitest";
import { matchBankLine, type BankLine, type Transaction } from "./match.ts";

// All data is made up. One test per case in SPEC.md.
const line = (changes: Partial<BankLine> = {}): BankLine => ({
  amount: 500,
  direction: "DR",
  date: "2026-05-10",
  currency: "PKR",
  ...changes,
});

const tx = (id: string, changes: Partial<BankLine> = {}): Transaction => ({ id, ...line(changes) });

describe("matchBankLine", () => {
  it("1. exact match", () => {
    const result = matchBankLine(line({ reference: "INV-1" }), [tx("t1", { reference: "INV-1" })]);
    expect(result).toEqual({ status: "matched", transaction_id: "t1" });
  });

  it("2. no match", () => {
    const result = matchBankLine(line({ amount: 700 }), [tx("t1")]);
    expect(result).toEqual({ status: "no_match" });
  });

  it("3. two candidates without a reference need review", () => {
    const result = matchBankLine(line(), [tx("t1"), tx("t2", { date: "2026-05-11" })]);
    expect(result).toEqual({ status: "needs_review" });
  });

  it("4. a split payment needs review", () => {
    const result = matchBankLine(line({ amount: 1000 }), [tx("t1", { amount: 600 }), tx("t2", { amount: 400 })]);
    expect(result).toEqual({ status: "needs_review" });
  });

  it("5. a refund does not match an expense", () => {
    const result = matchBankLine(line({ direction: "CR" }), [tx("t1", { direction: "DR" })]);
    expect(result).toEqual({ status: "no_match" });
  });

  it("6. a foreign currency line needs review", () => {
    const result = matchBankLine(line({ amount: 100, currency: "USD" }), [tx("t1", { amount: 100 })]);
    expect(result).toEqual({ status: "needs_review" });
  });

  it("7. matches 3 days apart but not 4", () => {
    expect(matchBankLine(line(), [tx("t1", { date: "2026-05-07" })])).toEqual({
      status: "matched",
      transaction_id: "t1",
    });
    expect(matchBankLine(line(), [tx("t2", { date: "2026-05-14" })])).toEqual({ status: "no_match" });
  });

  it("8. the reference breaks a tie", () => {
    const result = matchBankLine(line({ reference: "INV-2" }), [tx("t1"), tx("t2", { reference: "INV-2" })]);
    expect(result).toEqual({ status: "matched", transaction_id: "t2" });
  });

  it("9. an empty list is no match", () => {
    expect(matchBankLine(line(), [])).toEqual({ status: "no_match" });
  });

  it("10. a transaction with an empty date needs review", () => {
    const result = matchBankLine(line(), [tx("t1", { date: "" })]);
    expect(result).toEqual({ status: "needs_review" });
  });

  it("11. decimal split sums are compared in whole paisa", () => {
    const result = matchBankLine(
      line({ amount: 0.3 }),
      [tx("t1", { amount: 0.1 }), tx("t2", { amount: 0.2 })],
    );
    expect(result).toEqual({ status: "needs_review" });
  });
});