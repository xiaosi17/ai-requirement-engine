'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Code2, Package, LayoutDashboard, LogOut, LogIn, User as UserIcon } from 'lucide-react';
import { useUser } from '@/contexts/UserContext';

export function Sidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useUser();

  const navItems = [
    { href: '/', icon: Sparkles, label: '需求提交' },
    { href: '/requirements', icon: Code2, label: '需求对接' },
    { href: '/delivery', icon: Package, label: '需求交付' },
  ];

  return (
    <>
      <aside
        className={`fixed left-0 top-0 h-full z-50 flex flex-col bg-gradient-to-b from-white/95 to-blue-50/95 dark:from-slate-900/95 dark:to-blue-950/95 backdrop-blur-xl border-r border-blue-200 dark:border-blue-800 shadow-2xl transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Logo 区 */}
        <div className="h-16 flex items-center border-b border-blue-200 dark:border-blue-800 shrink-0">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2 group px-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-200 shadow-lg">
                <LayoutDashboard className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                AI需求引擎
              </span>
            </Link>
          )}
          {collapsed && (
            <div className="flex-1 flex items-center justify-center">
              <Link href="/" className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                <LayoutDashboard className="w-4 h-4 text-white" />
              </Link>
            </div>
          )}
        </div>

        {/* 导航菜单 */}
        <nav className={`${collapsed ? 'p-2' : 'p-3'} space-y-2 flex-1 overflow-y-auto`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} ${collapsed ? 'px-2' : 'px-3'} py-3 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                    : 'hover:bg-blue-100 dark:hover:bg-blue-900/50 text-foreground'
                }`}
              >
                <Icon className={`flex-shrink-0 ${collapsed ? 'w-4 h-4' : 'w-5 h-5'} ${isActive ? 'text-white' : 'text-blue-600 dark:text-blue-400'}`} />
                {!collapsed && (
                  <span className="text-sm font-medium">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* 用户信息区 */}
        {user && (
          <div className={`border-t border-blue-200 dark:border-blue-800 ${collapsed ? 'p-2' : 'p-3'} shrink-0`}>
            {!collapsed ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <UserIcon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{user.username}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    className="hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 p-2 shrink-0"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCollapsed(!collapsed)}
                  className="w-full hover:bg-blue-100 dark:hover:bg-blue-900/50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                  <UserIcon className="w-4 h-4 text-white" />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCollapsed(!collapsed)}
                  className="hover:bg-blue-100 dark:hover:bg-blue-900/50"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* 主内容区，根据收缩状态调整左边距 */}
      <main className={`transition-all duration-300 ${collapsed ? 'ml-16' : 'ml-64'}`}>
        <div className="container mx-auto px-6 py-4">
          {children}
        </div>
      </main>
    </>
  );
}
