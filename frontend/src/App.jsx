/**
 * App Root
 * Wraps everything in AuthProvider.
 * Shows AuthPage when logged out, DashboardPage when logged in.
 */

import './index.css';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import { AuthPage }      from './pages/AuthPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';

function AppInner() {
  const { user } = useAuth();
  return user ? <DashboardPage /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
