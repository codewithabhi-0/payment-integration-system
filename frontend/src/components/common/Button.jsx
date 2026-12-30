import Spinner from './Spinner';
import styles from './Button.module.css';

function Button({
  children,
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon = null,
  onClick,
}) {
  const className = [
    styles.button,
    styles[variant] || styles.primary,
    fullWidth ? styles.fullWidth : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={className}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? <Spinner size="sm" label="Processing" /> : icon}
      <span>{children}</span>
    </button>
  );
}

export default Button;
