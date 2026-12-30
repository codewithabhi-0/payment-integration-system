import styles from './QuickAmounts.module.css';

const PRESET_AMOUNTS = [10, 25, 50, 100];

function QuickAmounts({ selectedAmount, onSelect, disabled = false }) {
  const numericValue = Number(selectedAmount);

  return (
    <div className={styles.group} role="group" aria-label="Quick amount options">
      {PRESET_AMOUNTS.map((preset) => {
        const isActive = numericValue === preset;
        return (
          <button
            key={preset}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(String(preset))}
            className={`${styles.chip} ${isActive ? styles.active : ''}`}
            aria-pressed={isActive}
          >
            ${preset}
          </button>
        );
      })}
    </div>
  );
}

export default QuickAmounts;
