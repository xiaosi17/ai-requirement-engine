'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/Sidebar';
import { AuthDialog } from '@/components/AuthDialog';
import { useUser } from '@/contexts/UserContext';
import RequirementSubmissionPage from './(dashboard)/page';

export default function RootPage() {
  const { user, loading, authDialogOpen, setAuthDialogOpen } = useUser();
  const router = useRouter();

  useEffect(() => {
    // 如果用户未登录且不是在加载中，重定向到登录页
    if (!loading && !user) {
      router.push('/login');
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

  // 已登录，显示带布局的需求提交页面
  return (
    <>
      <Sidebar>
        <RequirementSubmissionPage />
      </Sidebar>
      <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </>
  );
}
