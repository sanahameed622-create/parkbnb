import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api, getToken, removeToken } from '../services/api';

interface AuthContextType {
  currentUser: User | null;
  currentRole: UserRole;
  switchRole: (role: UserRole) => Promise<void>;
  login: (email: string, password?: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
  favorites: string[];
  toggleFavorite: (spaceId: string) => void;
  isFavorite: (spaceId: string) => boolean;
  isLoading: boolean;
}

const SEED_CREDENTIALS: Record<UserRole, { email: string; pass: string }> = {
  GUEST: { email: 'zainab@parkbnb.test', pass: 'password123' },
  HOST: { email: 'tariq@parkbnb.test', pass: 'password123' },
  ADMIN: { email: 'admin@parkbnb.test', pass: 'admin123' },
};

const DEFAULT_USERS: Record<UserRole, User> = {
  GUEST: {
    id: 'usr-guest-01',
    email: 'zainab@parkbnb.test',
    fullName: 'Zainab Ahmed',
    role: 'GUEST',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    phone: '+92 300 1234567',
    createdAt: '2026-01-15T08:00:00Z',
  },
  HOST: {
    id: 'usr-host-01',
    email: 'tariq@parkbnb.test',
    fullName: 'Tariq Mehmood',
    role: 'HOST',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    phone: '+92 321 7654321',
    createdAt: '2026-02-10T09:30:00Z',
  },
  ADMIN: {
    id: 'usr-admin-01',
    email: 'admin@parkbnb.test',
    fullName: 'Farhan Zaidi (Admin)',
    role: 'ADMIN',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    phone: '+92 333 9988776',
    createdAt: '2026-01-01T00:00:00Z',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('parkbnb_role') as UserRole;
    return saved && ['GUEST', 'HOST', 'ADMIN'].includes(saved) ? saved : 'GUEST';
  });
  const [currentUser, setCurrentUser] = useState<User | null>(DEFAULT_USERS[currentRole] || DEFAULT_USERS.GUEST);
  const [favorites, setFavorites] = useState<string[]>(['sp-1', 'sp-2']);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Authenticate with real backend on initial mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const savedRole = (localStorage.getItem('parkbnb_role') as UserRole) || currentRole;
        const creds = SEED_CREDENTIALS[savedRole] || SEED_CREDENTIALS.GUEST;
        const res = await api.auth.login(creds.email, creds.pass);
        setCurrentRole(res.user.role);
        setCurrentUser(res.user);
      } catch (err) {
        console.warn('Backend login fallback to local default user:', err);
        setCurrentUser(DEFAULT_USERS[currentRole]);
      }
    };
    initAuth();
  }, []);

  const switchRole = async (role: UserRole) => {
    setIsLoading(true);
    setCurrentRole(role);
    localStorage.setItem('parkbnb_role', role);
    try {
      const creds = SEED_CREDENTIALS[role];
      const res = await api.auth.login(creds.email, creds.pass);
      setCurrentUser(res.user);
    } catch (err) {
      console.warn(`Failed backend login for ${role}, using default:`, err);
      setCurrentUser(DEFAULT_USERS[role]);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password = 'password123') => {
    setIsLoading(true);
    try {
      const res = await api.auth.login(email, password);
      setCurrentRole(res.user.role);
      setCurrentUser(res.user);
    } catch (err: any) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (fullName: string, email: string, password: string, role: UserRole) => {
    setIsLoading(true);
    try {
      await api.auth.register({
        full_name: fullName,
        email,
        password,
        role,
      });
      // Immediately log in after register
      await login(email, password);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    api.auth.logout();
    setCurrentUser(null);
  };

  const toggleFavorite = (spaceId: string) => {
    setFavorites(prev => 
      prev.includes(spaceId) ? prev.filter(id => id !== spaceId) : [...prev, spaceId]
    );
  };

  const isFavorite = (spaceId: string) => favorites.includes(spaceId);

  return (
    <AuthContext.Provider value={{
      currentUser,
      currentRole,
      switchRole,
      login,
      register,
      logout,
      favorites,
      toggleFavorite,
      isFavorite,
      isLoading,
    }}>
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
