/**
 * Auth Context
 * Provides user state and login/logout helpers to the whole app.
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('ciq_user') || 'null'); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const login = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const res = await authAPI.login({ email, password });
      localStorage.setItem('ciq_token', res.data.token);
      localStorage.setItem('ciq_user',  JSON.stringify(res.data.user));
      setUser(res.data.user);
      return true;
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      setError(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    setError('');
    try {
      const res = await authAPI.register({ name, email, password });
      localStorage.setItem('ciq_token', res.data.token);
      localStorage.setItem('ciq_user',  JSON.stringify(res.data.user));
      setUser(res.data.user);
      return true;
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed';
      setError(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Demo login — creates a mock JWT-less session stored in localStorage
  const demoLogin = () => {
    const user = { id: 'demo', name: 'Demo User', email: 'demo@ciq.ai', role: 'analyst' };
    localStorage.setItem('ciq_token', 'demo_token');
    localStorage.setItem('ciq_user',  JSON.stringify(user));
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('ciq_token');
    localStorage.removeItem('ciq_user');
    setUser(null);
    setError('');
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, setError, login, register, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
