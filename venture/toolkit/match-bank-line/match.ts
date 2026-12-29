export type BankLine = {
  amount: number;
  direction: "DR" | "CR";
  date: string; // YYYY-MM-DD
  currency: string;
  reference?: string;
};

export type Transaction = BankLine & { id: string };

export type MatchResult =
  | { status: "matched"; transaction_id: string }
  | { status: "no_match" }
  | { status: "needs_review" };

export function matchBankLine(line: BankLine, transactions: Transaction[]): MatchResult {
  throw new Error("not implemented");
}