import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, RegisterData } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Authentication Context Provider.
 * Fetches the currently logged-in user on app mount, keeps auth state,
 * and exposes login, register, and logout handlers.
 * 
 * @param {Object} props - React props.
 * @param {ReactNode} props.children - Child React nodes.
 * @returns {JSX.Element} Auth provider component.
 */
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Tries to fetch session profile data from backend.
   * If successful, user state is set; otherwise user state is cleared.
   */
  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  /**
   * Log in using login credentials.
   * 
   * @param {LoginCredentials} credentials - User credentials (login, password).
   * @throws {Error} If credentials validation or request fails.
   */
  const login = async (credentials: LoginCredentials) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
    } else {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Ошибка входа');
    }
  };

  /**
   * Register a new user in the system.
   * 
   * @param {RegisterData} userData - Registration fields (login, name, email, phone, password).
   * @throws {Error} If registration fails.
   */
  const register = async (userData: RegisterData) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
    } else {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Ошибка регистрации');
    }
  };

  /**
   * Logs out the user by clearing session cookie and state.
   */
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout failed', err);
    } finally {
      setUser(null);
    }
  };

  // Inactivity logout for hosts (30 minutes)
  useEffect(() => {
    if (!user || user.role !== 'host') return;

    let timeoutId: number;

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        logout();
      }, 30 * 60 * 1000);
    };

    const events = ['mousemove', 'keypress', 'mousedown', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, resetTimer);
    });

    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: fetchCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to consume the AuthContext state and handlers.
 * Must be used inside an AuthProvider.
 * 
 * @returns {AuthContextType} Auth state and helper functions.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
