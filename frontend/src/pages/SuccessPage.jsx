import { useState } from 'react';
import { Check, CheckCircle2, Copy, Download, Printer, RotateCcw } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import Button from '../components/common/Button';
import StatusCard from '../components/common/StatusCard';
import { formatUsd } from '../utils/formatCurrency';
import { getPaymentResult } from '../utils/paymentStorage';
import styles from './SuccessPage.module.css';

function SuccessPage() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const result = getPaymentResult();

  // Block direct visits unless capture was genuinely verified with status 5 (SUCCESS).
  if (!result || result.txnStatusId !== 5) {
    return <Navigate to="/" replace />;
  }

  const formattedDate = result.capturedAt
    ? new Date(result.capturedAt).toLocaleString()
    : '';

  async function handleCopyTxnRef() {
    if (!result.txnReference) return;

    try {
      await navigator.clipboard.writeText(result.txnReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  }

  function handleDownloadReceipt() {
    const lines = [
      '========================================',
      '        PAYFLOW — PAYMENT RECEIPT       ',
      '          (PayPal Sandbox Demo)         ',
      '========================================',
      `Status:                ${result.statusLabel || 'SUCCESS'}`,
      `Amount Paid:           ${result.amount != null ? `${formatUsd(result.amount)} ${result.currency || 'USD'}` : 'N/A'}`,
      `Order Reference:       ${result.orderReference || 'N/A'}`,
      `Transaction Reference: ${result.txnReference}`,
      `PayPal Order ID:       ${result.providerReference || 'N/A'}`,
      `Date & Time:           ${formattedDate || new Date().toLocaleString()}`,
      '========================================',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payflow-receipt-${result.orderReference || result.txnReference}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppLayout>
      <StatusCard
        tone="success"
        icon={<CheckCircle2 size={34} />}
        title="Payment Successful"
        subtitle="Your PayPal Sandbox transaction has been captured and verified."
        actions={
          <>
            <div className={styles.secondaryRow}>
              <Button
                variant="secondary"
                fullWidth
                icon={<Printer size={16} />}
                onClick={() => window.print()}
              >
                Print Receipt
              </Button>
              <Button
                variant="secondary"
                fullWidth
                icon={<Download size={16} />}
                onClick={handleDownloadReceipt}
              >
                Download Receipt
              </Button>
            </div>
            <Button
              variant="primary"
              fullWidth
              icon={<RotateCcw size={17} />}
              onClick={() => navigate('/')}
            >
              Make Another Payment
            </Button>
          </>
        }
      >
        <div className={styles.detailsBox}>
          <div className={styles.row}>
            <span className={styles.label}>Payment Status</span>
            <span className={styles.statusPill}>{result.statusLabel || 'SUCCESS'}</span>
          </div>

          {result.amount != null && (
            <div className={styles.row}>
              <span className={styles.label}>Amount Paid</span>
              <span className={styles.value}>
                {formatUsd(result.amount)} {result.currency || 'USD'}
              </span>
            </div>
          )}

          {result.orderReference && (
            <div className={styles.row}>
              <span className={styles.label}>Order Reference</span>
              <span className={styles.value}>{result.orderReference}</span>
            </div>
          )}

          <div className={styles.row}>
            <span className={styles.label}>Transaction Reference</span>
            <div className={styles.copyGroup}>
              <span className={styles.monoValue}>{result.txnReference}</span>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={handleCopyTxnRef}
                aria-label="Copy transaction reference"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {result.providerReference && (
            <div className={styles.row}>
              <span className={styles.label}>PayPal Order ID</span>
              <span className={styles.monoValue}>{result.providerReference}</span>
            </div>
          )}

          {formattedDate && (
            <div className={styles.row}>
              <span className={styles.label}>Date &amp; Time</span>
              <span className={styles.value}>{formattedDate}</span>
            </div>
          )}
        </div>
      </StatusCard>
    </AppLayout>
  );
}

export default SuccessPage;
