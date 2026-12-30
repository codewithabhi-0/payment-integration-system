import styles from './InputField.module.css';

function InputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  prefix = null,
  suffix = null,
  helperText = '',
  error = '',
  disabled = false,
  inputMode,
}) {
  return (
    <div className={styles.field}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}

      <div className={`${styles.inputWrapper} ${error ? styles.hasError : ''}`}>
        {prefix && <span className={styles.affix}>{prefix}</span>}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          inputMode={inputMode}
          className={styles.input}
          aria-invalid={Boolean(error)}
        />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>

      {error ? (
        <p className={styles.errorText} role="alert">
          {error}
        </p>
      ) : (
        helperText && <p className={styles.helper}>{helperText}</p>
      )}
    </div>
  );
}

export default InputField;
