import InputField from '../common/InputField';
import QuickAmounts from './QuickAmounts';
import styles from './AmountInput.module.css';

function AmountInput({ value, onChange, error, disabled = false }) {
  return (
    <div className={styles.container}>
      <InputField
        id="payment-amount"
        label="Amount"
        type="text"
        inputMode="decimal"
        prefix="$"
        suffix="USD"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="25.00"
        helperText="Enter an amount between $1.00 and $10,000.00 USD"
        error={error}
        disabled={disabled}
      />
      <p className={styles.quickLabel}>Quick select</p>
      <QuickAmounts selectedAmount={value} onSelect={onChange} disabled={disabled} />
    </div>
  );
}

export default AmountInput;
