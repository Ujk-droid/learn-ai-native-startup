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

const DAY_MS = 86_400_000;

function utcDayMs(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function daysApart(a: string, b: string): number {
  return Math.abs(utcDayMs(a) - utcDayMs(b)) / DAY_MS;
}

function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }
  const ms = Date.parse(`${date}T00:00:00Z`);
  return !Number.isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === date;
}

function normRef(reference?: string): string {
  return reference?.trim() ?? "";
}

function toPaisa(amount: number): number {
  return Math.round(amount * 100);
}

export function matchBankLine(line: BankLine, transactions: Transaction[]): MatchResult {
  if (!isValidDate(line.date)) {
    return { status: "needs_review" };
  }

  const linePaisa = toPaisa(line.amount);

  const hasInvalidTxDate = transactions.some(
    (tx) =>
      toPaisa(tx.amount) === linePaisa &&
      tx.direction === line.direction &&
      tx.currency === line.currency &&
      !isValidDate(tx.date),
  );
  if (hasInvalidTxDate) {
    return { status: "needs_review" };
  }

  if (line.currency !== "PKR") {
    return { status: "needs_review" };
  }

  const lineRef = normRef(line.reference);

  const candidates = transactions.filter((tx) => {
    if (toPaisa(tx.amount) !== linePaisa || tx.direction !== line.direction || tx.currency !== line.currency) {
      return false;
    }
    if (daysApart(tx.date, line.date) > 3) {
      return false;
    }
    const txRef = normRef(tx.reference);
    if (lineRef !== "" && txRef !== "" && txRef !== lineRef) {
      return false;
    }
    return true;
  });

  if (candidates.length === 1) {
    return { status: "matched", transaction_id: candidates[0].id };
  }

  if (candidates.length > 1) {
    if (lineRef !== "") {
      const refMatches = candidates.filter((tx) => normRef(tx.reference) === lineRef);
      if (refMatches.length === 1) {
        return { status: "matched", transaction_id: refMatches[0].id };
      }
    }
    return { status: "needs_review" };
  }

  const pool = transactions.filter(
    (tx) => tx.currency === "PKR" && tx.direction === line.direction && daysApart(tx.date, line.date) <= 3,
  );
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      if (toPaisa(pool[i].amount) + toPaisa(pool[j].amount) === linePaisa) {
        return { status: "needs_review" };
      }
    }
  }

  return { status: "no_match" };
}