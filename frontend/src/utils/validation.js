const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

export function generateOrderReference() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `ORDER-${randomDigits}`;
}

export function validateCheckoutForm({ amount, orderReference }) {
  const errors = {};
  const trimmedAmount = String(amount ?? '').trim();
  const parsedAmount = Number(trimmedAmount);

  if (!trimmedAmount) {
    errors.amount = 'Please enter a payment amount.';
  } else if (!DECIMAL_PATTERN.test(trimmedAmount) || !Number.isFinite(parsedAmount)) {
    errors.amount = 'Enter a valid amount with up to 2 decimal places (e.g., 25 or 25.50).';
  } else if (parsedAmount < 1) {
    errors.amount = 'Minimum amount is $1.00 USD.';
  } else if (parsedAmount > 10000) {
    errors.amount = 'Maximum amount is $10,000.00 USD.';
  }

  const trimmedOrderRef = String(orderReference ?? '').trim();
  if (!trimmedOrderRef) {
    errors.orderReference = 'Please enter an order reference.';
  } else if (trimmedOrderRef.length < 3) {
    errors.orderReference = 'Order reference must be at least 3 characters.';
  } else if (trimmedOrderRef.length > 50) {
    errors.orderReference = 'Order reference must be 50 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsedAmount: Number.isFinite(parsedAmount) ? Number(parsedAmount.toFixed(2)) : 0,
  };
}
