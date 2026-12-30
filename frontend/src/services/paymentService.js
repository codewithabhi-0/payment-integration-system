import apiClient from './apiClient';
import { normalizeApiError } from '../utils/errorHandler';

const DEFAULT_IDS = {
  userId: Number(import.meta.env.VITE_DEFAULT_USER_ID || 1),
  paymentMethodId: Number(import.meta.env.VITE_DEFAULT_PAYMENT_METHOD_ID || 1),
  providerId: Number(import.meta.env.VITE_DEFAULT_PROVIDER_ID || 1),
  paymentTypeId: Number(import.meta.env.VITE_DEFAULT_PAYMENT_TYPE_ID || 1),
};

export async function createPayment({ amount, orderReference }) {
  try {
    const payload = {
      ...DEFAULT_IDS,
      amount,
      currency: 'USD',
      merchantTransactionReference: orderReference,
    };

    const response = await apiClient.post('/v1/payments', payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function initiatePayment(txnReference) {
  try {
    const origin = window.location.origin;
    const encodedRef = encodeURIComponent(txnReference);

    const payload = {
      returnUrl: `${origin}/payment/confirming?txnReference=${encodedRef}`,
      cancelUrl: `${origin}/payment/cancelled?txnReference=${encodedRef}`,
    };

    const response = await apiClient.post(`/v1/payments/${encodedRef}/initiate`, payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function capturePayment(txnReference) {
  try {
    const encodedRef = encodeURIComponent(txnReference);
    const response = await apiClient.post(`/v1/payments/${encodedRef}/capture`);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
