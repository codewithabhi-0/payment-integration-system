import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import PaymentForm from '../components/checkout/PaymentForm';
import PaymentSteps from '../components/checkout/PaymentSteps';
import PaymentSummary from '../components/checkout/PaymentSummary';
import { createPayment, initiatePayment } from '../services/paymentService';
import { addPaymentHistoryEntry, savePendingPayment } from '../utils/paymentStorage';
import { generateOrderReference, validateCheckoutForm } from '../utils/validation';
import styles from './CheckoutPage.module.css';

function CheckoutPage() {
  const location = useLocation();
  const initialAmount = location.state?.initialAmount || '25';

  const [amount, setAmount] = useState(initialAmount);
  const [orderReference, setOrderReference] = useState(() => generateOrderReference());
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleAmountChange(nextAmount) {
    setAmount(nextAmount);
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: '' }));
    }
    setApiError(null);
  }

  function handleOrderReferenceChange(nextRef) {
    setOrderReference(nextRef);
    if (errors.orderReference) {
      setErrors((prev) => ({ ...prev, orderReference: '' }));
    }
    setApiError(null);
  }

  function handleRegenerateOrderRef() {
    setOrderReference(generateOrderReference());
    if (errors.orderReference) {
      setErrors((prev) => ({ ...prev, orderReference: '' }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setApiError(null);

    const validation = validateCheckoutForm({ amount, orderReference });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    const cleanOrderRef = orderReference.trim();
    let createdTxnRef = '';

    try {
      // Step 1: Create initial payment record in MySQL (status: CREATED).
      const created = await createPayment({
        amount: validation.parsedAmount,
        orderReference: cleanOrderRef,
      });

      if (!created?.txnReference) {
        throw {
          errorCode: 'INVALID_RESPONSE',
          errorMessage: 'Backend did not return a transaction reference.',
        };
      }

      createdTxnRef = created.txnReference;

      // Step 2: Create PayPal Sandbox order and get approval redirectUrl.
      const initiated = await initiatePayment(createdTxnRef);

      if (!initiated?.redirectUrl) {
        throw {
          errorCode: 'MISSING_REDIRECT_URL',
          errorMessage: 'PayPal approval link was not returned by the server.',
        };
      }

      // Save context before leaving the app for PayPal.
      savePendingPayment({
        txnReference: initiated.txnReference || createdTxnRef,
        providerReference: initiated.providerReference || '',
        amount: validation.parsedAmount,
        currency: 'USD',
        orderReference: cleanOrderRef,
      });

      window.location.assign(initiated.redirectUrl);
    } catch (err) {
      addPaymentHistoryEntry({
        status: 'FAILED',
        amount: validation.parsedAmount,
        currency: 'USD',
        orderReference: cleanOrderRef,
        txnReference: createdTxnRef,
        errorCode: err?.errorCode || 'REQUEST_FAILED',
      });
      setApiError(err);
      setIsSubmitting(false);
    }
  }

  return (
    <AppLayout>
      <div className={styles.grid}>
        <PaymentForm
          amount={amount}
          orderReference={orderReference}
          errors={errors}
          apiError={apiError}
          notice=""
          isSubmitting={isSubmitting}
          onAmountChange={handleAmountChange}
          onOrderReferenceChange={handleOrderReferenceChange}
          onRegenerateOrderRef={handleRegenerateOrderRef}
          onSubmit={handleSubmit}
        />

        <aside className={styles.sidebar}>
          <PaymentSummary amount={amount} orderReference={orderReference} />
          <PaymentSteps />
        </aside>
      </div>
    </AppLayout>
  );
}

export default CheckoutPage;
