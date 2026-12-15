import { formatCents } from "../lib/money";
import type { Payment } from "../lib/types";

interface Props {
  payments: Payment[];
  personName: (id: string) => string;
  onRemove: (id: string) => void;
}

export function PaymentList({ payments, personName, onRemove }: Props) {
  return (
    <section>
      <h2>Payments</h2>
      {payments.length === 0 ? (
        <p className="muted">No payments recorded yet.</p>
      ) : (
        <ul className="list">
          {payments.map((payment) => (
            <li key={payment.id}>
              <div>
                {personName(payment.from)} paid {personName(payment.to)}
              </div>
              <span>{formatCents(payment.amount)}</span>
              <button
                type="button"
                className="link"
                aria-label={`Remove payment from ${personName(payment.from)}`}
                onClick={() => onRemove(payment.id)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
