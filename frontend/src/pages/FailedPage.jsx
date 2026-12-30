import { RotateCcw, XCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import StatusCard from '../components/common/StatusCard';

function FailedPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state || {};
  const errorCode = state.errorCode || 'PAYMENT_FAILED';
  const errorMessage =
    state.errorMessage || 'We could not complete your PayPal payment. Please try again.';
  const previousAmount = state.amount;

  // Retry starts a fresh payment at checkout because failed captures cannot reuse old txnReference.
  function handleRetry() {
    navigate('/', {
      state: previousAmount ? { initialAmount: String(previousAmount) } : undefined,
    });
  }

  return (
    <AppLayout>
      <StatusCard
        tone="error"
        icon={<XCircle size={34} />}
        title="Payment Failed"
        subtitle="Your PayPal Sandbox transaction could not be completed."
        actions={
          <Button
            variant="primary"
            fullWidth
            icon={<RotateCcw size={17} />}
            onClick={handleRetry}
          >
            Retry Payment
          </Button>
        }
      >
        <Alert
          type="error"
          title="Transaction Error"
          message={errorMessage}
          errorCode={errorCode}
        />
      </StatusCard>
    </AppLayout>
  );
}

export default FailedPage;
