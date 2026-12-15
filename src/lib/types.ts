export interface Person {
  id: string;
  name: string;
}

/** Amounts are always integer cents. */
export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  /** Ids of the people sharing the expense equally. */
  splitBetween: string[];
}

export interface Transfer {
  from: string;
  to: string;
  amount: number;
}

/** A settle-up payment someone has already made. Amount is in cents. */
export interface Payment {
  id: string;
  from: string;
  to: string;
  amount: number;
}
