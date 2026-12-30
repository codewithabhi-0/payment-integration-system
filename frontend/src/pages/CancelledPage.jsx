import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/common/Button';
import StatusCard from '../components/common/StatusCard';
import {
  addPaymentHistoryEntry,
  clearPendingPayment,
  getPendingPayment,
} from '../utils/paymentStorage';
import styles from './CancelledPage.module.css';

function CancelledPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const recordedRef = useRef(false);

  const [context] = useState(() => {
    const pending = getPendingPayment();
    return {
      txnReference: searchParams.get('txnReference') || pending?.txnReference || '',
      providerReference: searchParams.get('token') || pending?.providerReference || '',
      orderReference: pending?.orderReference || '',
      amount: pending?.amount,
      currency: pending?.currency || 'USD',
    };
  });

  useEffect(() => {
    if (!recordedRef.current && (context.txnReference || context.orderReference)) {
      recordedRef.current = true;
      addPaymentHistoryEntry({
        status: 'CANCELLED',
        amount: context.amount ?? null,
        currency: context.currency,
        orderReference: context.orderReference,
        txnReference: context.txnReference,
        providerReference: context.providerReference,
      });
    }

    clearPendingPayment();
  }, [context]);

  function handleTryAgain() {
    navigate('/', {
      state: context.amount ? { initialAmount: String(context.amount) } : undefined,
    });
  }

  return (
    <AppLayout>
      <StatusCard
        tone="warning"
        icon={<AlertTriangle size={34} />}
        title="Payment Cancelled"
        subtitle="You cancelled the PayPal checkout before completing payment. No funds were captured."
        actions={
          <Button
            variant="primary"
            fullWidth
            icon={<RotateCcw size={17} />}
            onClick={handleTryAgain}
          >
            Try Payment Again
          </Button>
        }
      >
        {(context.orderReference || context.txnReference) && (
          <div className={styles.infoBox}>
            {context.orderReference && (
              <div className={styles.row}>
                <span className={styles.label}>Order Reference</span>
                <span className={styles.value}>{context.orderReference}</span>
              </div>
            )}
            {context.txnReference && (
              <div className={styles.row}>
                <span className={styles.label}>Transaction Reference</span>
                <span className={styles.value}>{context.txnReference}</span>
              </div>
            )}
          </div>
        )}
      </StatusCard>
    </AppLayout>
  );
}

export default CancelledPage;
