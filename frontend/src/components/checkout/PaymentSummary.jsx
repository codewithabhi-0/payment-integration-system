import { Lock } from 'lucide-react';
import { formatUsd } from '../../utils/formatCurrency';
import styles from './PaymentSummary.module.css';

function PaymentSummary({ amount, orderReference }) {
  const formattedAmount = formatUsd(amount);

  return (
    <section className={styles.card} aria-label="Payment summary">
      <h2 className={styles.heading}>Payment Summary</h2>

      <div className={styles.rows}>
        <div className={styles.row}>
          <span className={styles.label}>Order Reference</span>
          <span className={styles.value}>{orderReference.trim() || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Currency</span>
          <span className={styles.value}>USD</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Subtotal</span>
          <span className={styles.value}>{formattedAmount}</span>
        </div>
      </div>

      <hr className={styles.divider} />

      <div className={styles.totalRow}>
        <span>Total</span>
        <span className={styles.totalAmount}>{formattedAmount}</span>
      </div>

      <div className={styles.securityNote}>
        <Lock size={15} aria-hidden="true" />
        <span>Secured by PayPal Sandbox • Demo transaction</span>
      </div>
    </section>
  );
}

export default PaymentSummary;
