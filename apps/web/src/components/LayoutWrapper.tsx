'use client';

import { usePathname } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import BottomNav from '@/components/layout/BottomNav';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <>
      {!isAuthPage && <TopNav />}
      {children}
      {!isAuthPage && <BottomNav />}
    </>
  );
}
