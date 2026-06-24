import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/services';
import { setAuthToken, clearAuthToken, getStoredToken } from '@/services/api/client';
import type { User } from '@/shared/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    const stored = localStorage.getItem('pharmacy_user');
    if (token && stored) {
      setUser(JSON.parse(stored));
      authService.getMe().then(setUser).catch(() => {
        clearAuthToken();
        setUser(null);
      }).finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (username: string, password: string) => {
    const { token, user: authUser } = await authService.login(username, password);
    setAuthToken(token);
    localStorage.setItem('pharmacy_user', JSON.stringify(authUser));
    setUser(authUser);
  };

  const logout = () => {
    clearAuthToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
