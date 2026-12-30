import { ArrowRight, RefreshCw } from 'lucide-react';
import Alert from '../common/Alert';
import Button from '../common/Button';
import InputField from '../common/InputField';
import AmountInput from './AmountInput';
import styles from './PaymentForm.module.css';

function PaymentForm({
  amount,
  orderReference,
  errors,
  apiError,
  notice,
  isSubmitting,
  onAmountChange,
  onOrderReferenceChange,
  onRegenerateOrderRef,
  onSubmit,
}) {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h1 className={styles.title}>Pay with PayPal</h1>
        <p className={styles.subtitle}>Enter your payment details to launch PayPal Sandbox.</p>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {apiError && (
          <Alert
            type="error"
            title="Unable to start payment"
            message={apiError.errorMessage}
            errorCode={apiError.errorCode}
          />
        )}

        {notice && <Alert type="info" message={notice} />}

        <AmountInput
          value={amount}
          onChange={onAmountChange}
          error={errors.amount}
          disabled={isSubmitting}
        />

        <div className={styles.currencyRow}>
          <span className={styles.currencyLabel}>Currency</span>
          <div className={styles.currencyBox}>
            <span>USD — US Dollar</span>
            <span className={styles.currencyTag}>Fixed</span>
          </div>
        </div>

        <div className={styles.orderRow}>
          <div className={styles.orderHeader}>
            <label htmlFor="order-reference" className={styles.currencyLabel}>
              Order Reference
            </label>
            <button
              type="button"
              className={styles.regenerateBtn}
              onClick={onRegenerateOrderRef}
              disabled={isSubmitting}
            >
              <RefreshCw size={13} aria-hidden="true" />
              New ID
            </button>
          </div>

          <InputField
            id="order-reference"
            value={orderReference}
            onChange={(e) => onOrderReferenceChange(e.target.value)}
            placeholder="ORDER-1042"
            helperText="Unique reference sent to the backend as merchantTransactionReference"
            error={errors.orderReference}
            disabled={isSubmitting}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isSubmitting}
          icon={<ArrowRight size={18} />}
        >
          {isSubmitting ? 'Redirecting to PayPal...' : 'Pay with PayPal'}
        </Button>

        <p className={styles.footerNote}>
          You will be redirected to PayPal Sandbox to authorize this payment.
        </p>
      </form>
    </section>
  );
}

export default PaymentForm;
