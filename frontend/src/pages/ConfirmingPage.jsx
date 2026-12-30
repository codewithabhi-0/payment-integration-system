import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import Spinner from '../components/common/Spinner';
import StatusCard from '../components/common/StatusCard';
import { capturePayment } from '../services/paymentService';
import {
  addPaymentHistoryEntry,
  clearPendingPayment,
  getPaymentResult,
  getPendingPayment,
  hasCaptureStarted,
  markCaptureStarted,
  savePaymentResult,
} from '../utils/paymentStorage';
import styles from './ConfirmingPage.module.css';

function ConfirmingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Prevents React StrictMode from firing two capture requests on mount.
  const captureTriggeredRef = useRef(false);

  const urlTxnRef = searchParams.get('txnReference');
  const paypalToken = searchParams.get('token');
  const pending = getPendingPayment();
  const txnReference = urlTxnRef || pending?.txnReference || '';

  useEffect(() => {
    if (captureTriggeredRef.current) return;
    captureTriggeredRef.current = true;

    if (!txnReference) {
      clearPendingPayment();
      navigate('/payment/failed', {
        replace: true,
        state: {
          errorCode: 'MISSING_SESSION',
          errorMessage: 'Payment session details were missing. Please start a new payment.',
          amount: pending?.amount,
        },
      });
      return;
    }

    // If user refreshes this page after capture already ran, do not call /capture again.
    if (hasCaptureStarted(txnReference)) {
      const savedResult = getPaymentResult();
      if (savedResult?.txnReference === txnReference && savedResult?.txnStatusId === 5) {
        navigate('/payment/success', { replace: true });
      } else {
        navigate('/payment/failed', {
          replace: true,
          state: {
            errorCode: 'CAPTURE_ALREADY_ATTEMPTED',
            errorMessage: 'This payment session was already processed. Please start a new payment.',
            amount: pending?.amount,
          },
        });
      }
      return;
    }

    markCaptureStarted(txnReference);

    async function runCapture() {
      try {
        const response = await capturePayment(txnReference);

        if (response?.txnStatusId !== 5) {
          throw {
            errorCode: 'UNEXPECTED_STATUS',
            errorMessage: `Payment capture returned unexpected status (${response?.txnStatusId ?? 'unknown'}).`,
          };
        }

        const verifiedResult = {
          txnReference: response.txnReference || txnReference,
          providerReference:
            response.providerReference || paypalToken || pending?.providerReference || '',
          txnStatusId: response.txnStatusId,
          statusLabel: 'SUCCESS',
          amount: pending?.amount ?? null,
          currency: pending?.currency || 'USD',
          orderReference: pending?.orderReference || '',
          capturedAt: new Date().toISOString(),
        };

        savePaymentResult(verifiedResult);
        addPaymentHistoryEntry({
          status: 'SUCCESS',
          amount: verifiedResult.amount,
          currency: verifiedResult.currency,
          orderReference: verifiedResult.orderReference,
          txnReference: verifiedResult.txnReference,
          providerReference: verifiedResult.providerReference,
          createdAt: verifiedResult.capturedAt,
        });

        clearPendingPayment();
        navigate('/payment/success', { replace: true });
      } catch (err) {
        const errorCode = err?.errorCode || 'CAPTURE_FAILED';

        addPaymentHistoryEntry({
          status: 'FAILED',
          amount: pending?.amount ?? null,
          currency: pending?.currency || 'USD',
          orderReference: pending?.orderReference || '',
          txnReference,
          providerReference: paypalToken || pending?.providerReference || '',
          errorCode,
        });

        clearPendingPayment();
        navigate('/payment/failed', {
          replace: true,
          state: {
            errorCode,
            errorMessage: err?.errorMessage || 'Could not confirm your PayPal payment.',
            amount: pending?.amount,
          },
        });
      }
    }

    runCapture();
  }, [navigate, paypalToken, pending?.amount, pending?.currency, pending?.orderReference, pending?.providerReference, txnReference]);

  return (
    <AppLayout>
      <StatusCard
        tone="info"
        icon={<Spinner size="lg" label="Confirming payment" />}
        title="Confirming Your Payment"
        subtitle="Please wait while we verify and capture your PayPal Sandbox transaction."
      >
        <div className={styles.stepsBox}>
          {txnReference && (
            <div className={styles.row}>
              <span className={styles.label}>Transaction Reference</span>
              <span className={styles.value}>{txnReference}</span>
            </div>
          )}
          {(paypalToken || pending?.providerReference) && (
            <div className={styles.row}>
              <span className={styles.label}>PayPal Order ID</span>
              <span className={styles.value}>{paypalToken || pending?.providerReference}</span>
            </div>
          )}
        </div>
        <p className={styles.note}>Do not close or refresh this tab.</p>
      </StatusCard>
    </AppLayout>
  );
}

export default ConfirmingPage;
