import { Loader2 } from 'lucide-react';
import styles from './Spinner.module.css';

const SIZE_MAP = {
  sm: 16,
  md: 24,
  lg: 40,
};

function Spinner({ size = 'md', label = 'Loading' }) {
  return (
    <Loader2
      size={SIZE_MAP[size] || SIZE_MAP.md}
      className={styles.spinner}
      aria-label={label}
      role="status"
    />
  );
}

export default Spinner;
