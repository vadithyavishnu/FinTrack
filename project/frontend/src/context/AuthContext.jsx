import React, { createContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import * as authService from '../services/authService';
import toast from 'react-hot-toast';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  const login = async (username, password) => {
    const res = await authService.login({ username, password });
    const { user: userData, token } = res.data;
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
    toast.success(`Welcome back, ${userData.fullName || userData.username}!`);
    return userData;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {}
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    toast.success('Logged out successfully');
  };

  const refreshUser = async () => {
    const res = await api.get('/auth/me');
    setUser(res.data.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};
