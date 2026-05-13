'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'developer' | 'admin';
  token?: string;
}

interface UserContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, role?: 'user' | 'developer' | 'admin') => Promise<void>;
  logout: () => void;
  loading: boolean;
  authDialogOpen: boolean;
  setAuthDialogOpen: (open: boolean) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      // 从 localStorage 读取用户信息
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          
          // 验证 token 是否有效
          const response = await fetch('/api/auth/verify', {
            headers: {
              'Authorization': `Bearer ${userData.token}`,
            },
          });

          if (response.ok) {
            setUser(userData);
          } else {
            // Token 无效，清除存储
            localStorage.removeItem('user');
          }
        } catch (error) {
          console.error('Failed to verify user:', error);
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initializeAuth();

    // 监听全局打开登录对话框的事件
    const handleOpenAuthDialog = () => setAuthDialogOpen(true);
    window.addEventListener('openAuthDialog', handleOpenAuthDialog);
    
    return () => {
      window.removeEventListener('openAuthDialog', handleOpenAuthDialog);
    };
  }, []);

  const login = async (username: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '登录失败');
    }

    const data = await response.json();
    const userData = { ...data.user, token: data.token };
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const register = async (
    username: string,
    email: string,
    password: string,
    role: 'user' | 'developer' | 'admin' = 'user'
  ) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || '注册失败');
    }

    const data = await response.json();
    const userData = { ...data.user, token: data.token };
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <UserContext.Provider value={{ user, login, register, logout, loading, authDialogOpen, setAuthDialogOpen }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
