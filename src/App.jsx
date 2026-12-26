import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import DonorDashboard from './components/DonorDashboard';
import HospitalDashboard from './components/HospitalDashboard';
import AdminDashboard from './components/AdminDashboard';
import RequestDetailPage from './components/RequestDetailPage';
import PrivacyPolicyPage from './components/PrivacyPolicyPage';
import PaymentStatusPage from './components/PaymentStatusPage';
import SupportThankYouPage from './components/SupportThankYouPage';
import { LangProvider } from './utils/i18n.jsx';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';
import EmailVerificationPage from './components/EmailVerificationPage';

function App() {
  console.log('🔍 VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
  console.log('🔍 MODE:', import.meta.env.MODE);

  return (
    <LangProvider>
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard-donateur" element={<DonorDashboard />} />
        <Route path="/dashboard-hopital" element={<HospitalDashboard />} />
        <Route path="/dashboard-admin" element={<AdminDashboard />} />
        <Route path="/cas/:id" element={<RequestDetailPage />} />
        <Route path="/politique-de-confidentialite" element={<PrivacyPolicyPage />} />
        <Route path="/paiement/succes" element={<PaymentStatusPage status="success" />} />
        <Route path="/paiement/annule" element={<PaymentStatusPage status="cancelled" />} />
        <Route path="/merci" element={<SupportThankYouPage />} />
        <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<EmailVerificationPage />} />
      </Routes>
    </Router>
    </LangProvider>
  );
}

export default App;