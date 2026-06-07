import './globals.css';
import type { Metadata } from 'next';
import { Providers } from '@/components/providers';
import TopNav from '@/components/layout/TopNav';
import BottomNav from '@/components/layout/BottomNav';
import ErrorBoundary from '@/components/ErrorBoundary';

export const metadata: Metadata = {
  title: 'CampusArena',
  description: 'Competitive gaming for Nigerian universities.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7faf5] text-[#191d19] antialiased">
        <Providers>
          <ErrorBoundary>
            <TopNav />
            {children}
            <BottomNav />
          </ErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}
