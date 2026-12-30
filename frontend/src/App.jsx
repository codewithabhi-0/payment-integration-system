import { Navigate, Route, Routes } from 'react-router-dom';
import CheckoutPage from './pages/CheckoutPage';
import ConfirmingPage from './pages/ConfirmingPage';
import SuccessPage from './pages/SuccessPage';
import CancelledPage from './pages/CancelledPage';
import FailedPage from './pages/FailedPage';
import HistoryPage from './pages/HistoryPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<CheckoutPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/payment/confirming" element={<ConfirmingPage />} />
      <Route path="/payment/success" element={<SuccessPage />} />
      <Route path="/payment/cancelled" element={<CancelledPage />} />
      <Route path="/payment/cancel" element={<CancelledPage />} />
      <Route path="/payment/failed" element={<FailedPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
