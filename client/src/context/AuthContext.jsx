import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe, loginUser, registerUser, logoutUser } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login'); // 'login' | 'register' | 'forgot'

  const toast = useToast();

  const fetchCurrentUser = useCallback(async () => {
    try {
      setLoading(true);
      const currentUser = await getMe();
      setUser(currentUser);
    } catch {
      setUser(null);
      // If user is not logged in on initial load, prompt login to store details
      setAuthModalOpen(true);
      setAuthModalTab('login');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const openAuth = (tab = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const closeAuth = () => {
    setAuthModalOpen(false);
  };

  const login = async (username, password) => {
    try {
      const data = await loginUser(username, password);
      setUser(data.user);
      closeAuth();
      toast.success(`Welcome back, ${data.user.username}!`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const register = async (username, password, question, answer) => {
    try {
      const data = await registerUser(username, password, question, answer);
      setUser(data.user);
      closeAuth();
      toast.success(`Account created! Welcome to Alkaarify, ${data.user.username}`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
      toast.info('You have been logged out.');
    } catch {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authModalOpen,
        authModalTab,
        setAuthModalTab,
        openAuth,
        closeAuth,
        login,
        register,
        logout,
        refreshUser: fetchCurrentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
