import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import { Toaster } from 'sonner';
import { UserProvider } from '@/contexts/UserContext';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'AI需求引擎',
    template: '%s | AI需求引擎',
  },
  description: 'AI需求引擎是专为创新者打造的桥梁。无论您是产品经理、创业者还是普通用户，只需描述您的需求，AI助手将为您生成专业文档。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {isDev && <Inspector />}
        <UserProvider>{children}</UserProvider>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
