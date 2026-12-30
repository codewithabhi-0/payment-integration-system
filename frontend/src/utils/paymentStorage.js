const PENDING_KEY = 'payflow_pending_payment';
const RESULT_KEY = 'payflow_last_result';
const HISTORY_KEY = 'payflow_payment_history';
const CAPTURE_LOCK_PREFIX = 'payflow_capture_started_';
const MAX_HISTORY_ITEMS = 25;

// Persist transaction context across the external PayPal redirect.
export function savePendingPayment(paymentContext) {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(paymentContext));
  } catch {
    // Ignore storage quota/privacy mode errors; URL query params act as backup.
  }
}

export function getPendingPayment() {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearPendingPayment() {
  try {
    sessionStorage.removeItem(PENDING_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function savePaymentResult(result) {
  try {
    sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage errors.
  }
}

export function getPaymentResult() {
  try {
    const raw = sessionStorage.getItem(RESULT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function hasCaptureStarted(txnReference) {
  try {
    return sessionStorage.getItem(`${CAPTURE_LOCK_PREFIX}${txnReference}`) === 'true';
  } catch {
    return false;
  }
}

export function markCaptureStarted(txnReference) {
  try {
    sessionStorage.setItem(`${CAPTURE_LOCK_PREFIX}${txnReference}`, 'true');
  } catch {
    // Ignore storage errors.
  }
}

export function getPaymentHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Upsert by txnReference so StrictMode remounts or refreshes never create duplicate rows.
export function addPaymentHistoryEntry(entry) {
  try {
    const existing = getPaymentHistory();
    const record = {
      id: entry.txnReference || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      status: entry.status || 'FAILED',
      amount: entry.amount ?? null,
      currency: entry.currency || 'USD',
      orderReference: entry.orderReference || '',
      txnReference: entry.txnReference || '',
      providerReference: entry.providerReference || '',
      errorCode: entry.errorCode || '',
      createdAt: entry.createdAt || new Date().toISOString(),
    };

    const filtered = entry.txnReference
      ? existing.filter((item) => item.txnReference !== entry.txnReference)
      : existing;

    const updated = [record, ...filtered].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('payflow-history-updated'));
    return updated;
  } catch {
    return [];
  }
}

export function clearPaymentHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
    window.dispatchEvent(new Event('payflow-history-updated'));
  } catch {
    // Ignore storage errors.
  }
}
