import { useState } from 'react';
import { ArrowLeft, Check, Copy, History, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/common/Button';
import { formatUsd } from '../utils/formatCurrency';
import { clearPaymentHistory, getPaymentHistory } from '../utils/paymentStorage';
import styles from './HistoryPage.module.css';

function HistoryPage() {
  const navigate = useNavigate();
  const [history, setHistory] = useState(() => getPaymentHistory());
  const [copiedId, setCopiedId] = useState('');

  function handleClearHistory() {
    clearPaymentHistory();
    setHistory([]);
  }

  async function handleCopy(txnReference) {
    if (!txnReference) return;

    try {
      await navigator.clipboard.writeText(txnReference);
      setCopiedId(txnReference);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  }

  return (
    <AppLayout>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Recent Payments</h1>
          <p className={styles.subtitle}>Saved locally in this browser for your PayFlow demo sessions.</p>
        </div>

        <div className={styles.headerActions}>
          {history.length > 0 && (
            <Button variant="secondary" icon={<Trash2 size={15} />} onClick={handleClearHistory}>
              Clear
            </Button>
          )}
          <Button variant="primary" icon={<ArrowLeft size={16} />} onClick={() => navigate('/')}>
            Checkout
          </Button>
        </div>
      </div>

      {history.length === 0 ? (
        <section className={styles.emptyCard}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <History size={26} />
          </div>
          <h2 className={styles.emptyTitle}>No payment history yet</h2>
          <p className={styles.emptyText}>
            Complete, cancel, or test a payment on Checkout to see your activity here.
          </p>
          <Button variant="primary" onClick={() => navigate('/')}>
            Start a Demo Payment
          </Button>
        </section>
      ) : (
        <div className={styles.list}>
          {history.map((item) => (
            <article key={item.id} className={styles.itemCard}>
              <div className={styles.itemTop}>
                <div className={styles.amountGroup}>
                  <span className={styles.amount}>
                    {item.amount != null ? `${formatUsd(item.amount)} ${item.currency}` : '—'}
                  </span>
                  <span className={`${styles.statusPill} ${styles[`status${item.status}`] || ''}`}>
                    {item.status}
                  </span>
                </div>
                <span className={styles.timestamp}>
                  {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
                </span>
              </div>

              <div className={styles.metaGrid}>
                {item.orderReference && (
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Order Reference</span>
                    <span className={styles.metaValue}>{item.orderReference}</span>
                  </div>
                )}

                {item.txnReference && (
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Transaction Reference</span>
                    <div className={styles.monoRow}>
                      <span className={styles.monoValue}>{item.txnReference}</span>
                      <button
                        type="button"
                        className={styles.copyBtn}
                        onClick={() => handleCopy(item.txnReference)}
                      >
                        {copiedId === item.txnReference ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedId === item.txnReference ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {item.providerReference && (
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>PayPal Order ID</span>
                    <span className={styles.monoValue}>{item.providerReference}</span>
                  </div>
                )}

                {item.errorCode && (
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Error Code</span>
                    <span className={styles.metaValue}>{item.errorCode}</span>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </AppLayout>
  );
}

export default HistoryPage;
