import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ParticlesBackground from './components/ParticlesBackground';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DonorsPage from './pages/DonorsPage';
import HospitalsPage from './pages/HospitalsPage';
import AdminsPage from './pages/AdminsPage';
import InventoryPage from './pages/InventoryPage';
import RequestsPage from './pages/RequestsPage';
import ActivityLogPage from './pages/ActivityLogPage';
import Dashboard from './pages/Dashboard';
import './App.css';

const AppShell: React.FC = () => {
  const location = useLocation();
  const hideParticles = location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/logout';

  return (
    <div className="app-shell">
      {!hideParticles && <ParticlesBackground />}
      <div className="app-content">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/donors" element={<DonorsPage />} />
            <Route path="/hospitals" element={<HospitalsPage />} />
            <Route path="/admins" element={<AdminsPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/activity-log" element={<ActivityLogPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </Router>
  );
}

export default App;
