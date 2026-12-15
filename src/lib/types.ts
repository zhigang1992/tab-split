export interface Person {
  id: string;
  name: string;
}

/**
 * An uneven split. Per person: a whole number of shares, or the cents they owe.
 * Holds only people in the split, each with a value above zero.
 */
export interface Split {
  mode: "shares" | "exact";
  values: Record<string, number>;
}

/** Amounts are always integer cents. */
export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  /** Ids of the people sharing the expense: with a split, the same ids as `split.values`. */
  splitBetween: string[];
  /** Missing means split equally, as in tabs saved before split modes existed. */
  split?: Split;
}

export interface Transfer {
  from: string;
  to: string;
  amount: number;
}
