const FRIENDLY_ERROR_MESSAGES = {
  '20000': 'Something went wrong on the payment server. Please check MySQL and try again.',
  '20001': 'Payment service could not connect to PayPal provider. Make sure port 8083 and Eureka are running.',
  '20002': 'Received an unexpected response from the PayPal provider service.',
  '20003': 'Unable to create PayPal order. Check that Redis and PayPal Sandbox credentials are active.',
  '20004': 'Failed to update transaction status in the database.',
  '20005': 'This payment transaction cannot be processed again. Please start a new payment.',
  '20006': 'This transaction is already finalized and cannot be modified.',
};

export function normalizeApiError(error) {
  // Network / server offline (no HTTP response received from backend)
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') {
      return {
        errorCode: 'TIMEOUT',
        errorMessage: 'The payment server took too long to respond. Please try again.',
      };
    }

    return {
      errorCode: 'NETWORK_ERROR',
      errorMessage: 'Cannot reach the payment server at localhost:8082. Please make sure the backend is running.',
    };
  }

  const data = error.response.data;
  const errorCode = data?.errorCode ? String(data.errorCode) : `HTTP_${error.response.status}`;
  const rawMessage = data?.errorMessage || data?.message || '';
  const errorMessage =
    FRIENDLY_ERROR_MESSAGES[errorCode] ||
    rawMessage ||
    'Payment request failed. Please try again.';

  return { errorCode, errorMessage };
}
