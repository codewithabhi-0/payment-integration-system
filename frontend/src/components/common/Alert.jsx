import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import styles from './Alert.module.css';

const ICON_MAP = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

function Alert({ type = 'error', title = '', message, errorCode = '' }) {
  if (!message) return null;

  const Icon = ICON_MAP[type] || AlertCircle;

  return (
    <div className={`${styles.alert} ${styles[type] || styles.error}`} role="alert">
      <Icon size={18} className={styles.icon} aria-hidden="true" />
      <div className={styles.content}>
        {title && <p className={styles.title}>{title}</p>}
        <p className={styles.message}>{message}</p>
        {errorCode && <span className={styles.codePill}>Error Code: {errorCode}</span>}
      </div>
    </div>
  );
}

export default Alert;
