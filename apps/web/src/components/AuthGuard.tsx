'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getToken } from '@/lib/auth';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = getToken();
    const isAuthPage = pathname === '/login' || pathname === '/register';

    if (!token && !isAuthPage) {
      router.push('/login');
    }
  }, [router, pathname]);

  return <>{children}</>;
}
