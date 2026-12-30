import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { History, Wallet } from 'lucide-react';
import { getPaymentHistory } from '../../utils/paymentStorage';
import styles from './Header.module.css';

function Header() {
  const location = useLocation();
  const [historyCount, setHistoryCount] = useState(() => getPaymentHistory().length);

  useEffect(() => {
    function syncCount() {
      setHistoryCount(getPaymentHistory().length);
    }

    syncCount();
    window.addEventListener('payflow-history-updated', syncCount);
    return () => window.removeEventListener('payflow-history-updated', syncCount);
  }, [location.pathname]);

  const isHistoryPage = location.pathname === '/history';

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <span className={styles.logoBox} aria-hidden="true">
            <Wallet size={20} />
          </span>
          <span>PayFlow</span>
        </Link>

        <div className={styles.rightGroup}>
          <Link
            to="/history"
            className={`${styles.historyLink} ${isHistoryPage ? styles.historyLinkActive : ''}`}
          >
            <History size={15} aria-hidden="true" />
            <span>History</span>
            {historyCount > 0 && <span className={styles.countBadge}>{historyCount}</span>}
          </Link>

          <span className={styles.sandboxBadge} title="Test environment using PayPal Sandbox">
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.sandboxText}>Sandbox Mode</span>
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
