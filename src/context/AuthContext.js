'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { apiLogin, apiRegister, apiGetProfile, apiGetMyBookings } from '@/lib/api';
import { setActiveUserKey, clearActiveUserKey } from '@/lib/demoBookings';

const AuthContext = createContext(null);

const TOKEN_KEY = 'sb_token';

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(null);
  const [loading, setLoading] = useState(true);

  /* ── Restore session on mount ── */
  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) { setLoading(false); return; }

    apiGetProfile(stored)
      .then(data => {
        setToken(stored);
        setUser(data.user ?? data);
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  /* ── Register ── */
  const register = async ({ firstName, lastName, email, phone, password }) => {
    try {
      const data = await apiRegister({
        name: `${firstName} ${lastName}`.trim(),
        email,
        password,
        phone,
      });
      const jwt = data.token;
      const resolved = data.user ?? data;
      localStorage.setItem(TOKEN_KEY, jwt);
      setToken(jwt);
      setUser(resolved);
      setActiveUserKey(resolved);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  /* ── Login ── */
  const login = async ({ email, password }) => {
    try {
      const data = await apiLogin({ email, password });
      const jwt = data.token;
      const resolved = data.user ?? data;
      localStorage.setItem(TOKEN_KEY, jwt);
      setToken(jwt);
      setUser(resolved);
      setActiveUserKey(resolved);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  /* ── Logout ── */
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    clearActiveUserKey();
    setToken(null);
    setUser(null);
  };

  /* ── Bookings ── */
  const getUserBookings = async () => {
    if (!token) return [];
    try {
      const data = await apiGetMyBookings(token);
      return Array.isArray(data) ? data : data.bookings ?? [];
    } catch {
      return [];
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, getUserBookings }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
