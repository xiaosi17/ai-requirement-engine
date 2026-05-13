'use client';

import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { AuthDialog } from '@/components/AuthDialog';
import { useUser } from '@/contexts/UserContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { authDialogOpen, setAuthDialogOpen } = useUser();
  
  return (
    <AuthGuard>
      <Sidebar>{children}</Sidebar>
      <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </AuthGuard>
  );
}
