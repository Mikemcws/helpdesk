import { createContext, useContext, useEffect, useState } from 'react';
import { AuthAPI } from '../api/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('helpdesk_user');
    const savedCompany = localStorage.getItem('helpdesk_company');
    const token = localStorage.getItem('helpdesk_token');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      setCompany(savedCompany ? JSON.parse(savedCompany) : null);
    }
    setLoading(false);
  }, []);

  function persist(data) {
    localStorage.setItem('helpdesk_token', data.token);
    localStorage.setItem('helpdesk_user', JSON.stringify(data.user));
    localStorage.setItem('helpdesk_company', JSON.stringify(data.company || null));
    setUser(data.user);
    setCompany(data.company || null);
  }

  async function login(email, password) {
    const data = await AuthAPI.login(email, password);
    persist(data);
    return data;
  }

  async function registerCompany(payload) {
    const data = await AuthAPI.registerCompany(payload);
    persist(data);
    return data;
  }

  function logout() {
    localStorage.removeItem('helpdesk_token');
    localStorage.removeItem('helpdesk_user');
    localStorage.removeItem('helpdesk_company');
    setUser(null);
    setCompany(null);
  }

  const value = {
    user,
    company,
    loading,
    isAdmin: user?.role === 'ADMIN',
    login,
    registerCompany,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
