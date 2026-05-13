'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/contexts/UserContext';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // 如果用户未登录且不是在加载中，重定向到登录页
    if (!loading) {
      if (!user) {
        // 额外检查 localStorage，避免状态同步延迟导致的问题
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
          router.push('/login');
        }
      }
    }
  }, [user, loading, router]);

  // 加载中时显示加载动画
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  // 未登录时不渲染内容（会被重定向）
  if (!user) {
    return null;
  }

  // 已登录，渲染子组件
  return <>{children}</>;
}
