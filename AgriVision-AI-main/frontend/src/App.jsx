import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Features from './pages/Features.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Farms from './pages/Farms.jsx';
import ScanCrop from './pages/ScanCrop.jsx';
import PredictionResult from './pages/PredictionResult.jsx';
import ScanHistory from './pages/ScanHistory.jsx';
import Advisory from './pages/Advisory.jsx';
import Weather from './pages/Weather.jsx';
import Feedback from './pages/Feedback.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/features" element={<Features />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/register" element={<Navigate to="/signup" replace />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/farms" element={<ProtectedRoute><Farms /></ProtectedRoute>} />
      <Route path="/scan" element={<ProtectedRoute><ScanCrop /></ProtectedRoute>} />
      <Route path="/result" element={<ProtectedRoute><PredictionResult /></ProtectedRoute>} />
      <Route path="/result/:id" element={<ProtectedRoute><PredictionResult /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><ScanHistory /></ProtectedRoute>} />
      <Route path="/advisory" element={<ProtectedRoute><Advisory /></ProtectedRoute>} />
      <Route path="/weather" element={<ProtectedRoute><Weather /></ProtectedRoute>} />
      <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard section="overview" /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminDashboard section="users" /></ProtectedRoute>} />
      <Route path="/admin/farms" element={<ProtectedRoute requireAdmin><AdminDashboard section="farms" /></ProtectedRoute>} />
      <Route path="/admin/scans" element={<ProtectedRoute requireAdmin><AdminDashboard section="scans" /></ProtectedRoute>} />
      <Route path="/admin/advisories" element={<ProtectedRoute requireAdmin><AdminDashboard section="advisories" /></ProtectedRoute>} />
      <Route path="/admin/feedback" element={<ProtectedRoute requireAdmin><AdminDashboard section="feedback" /></ProtectedRoute>} />
      <Route path="/admin/analytics" element={<ProtectedRoute requireAdmin><AdminDashboard section="analytics" /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute requireAdmin><AdminDashboard section="settings" /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
