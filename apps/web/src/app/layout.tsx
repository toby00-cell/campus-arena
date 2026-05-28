import './globals.css';
import type { Metadata } from 'next';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import TopNav from '@/components/layout/TopNav';
import BottomNav from '@/components/layout/BottomNav';
import ErrorBoundary from '@/components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

export const metadata: Metadata = {
  title: 'CampusArena',
  description: 'Competitive gaming for Nigerian universities.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7faf5] text-[#191d19] antialiased">
        <QueryClientProvider client={queryClient}>
          <ErrorBoundary>
            <TopNav />
            {children}
            <BottomNav />
          </ErrorBoundary>
        </QueryClientProvider>
      </body>
    </html>
  );
}
