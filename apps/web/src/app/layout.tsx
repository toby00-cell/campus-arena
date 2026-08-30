import './globals.css';
import type { Metadata } from 'next';
import { Providers } from '@/components/providers';
import ErrorBoundary from '@/components/ErrorBoundary';
import AuthGuard from '@/components/AuthGuard';
import LayoutWrapper from '@/components/LayoutWrapper';

export const metadata: Metadata = {
  title: 'CampusArena',
  description: 'Competitive gaming for Nigerian universities.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-[#f7faf5] text-[#191d19] antialiased">
        <Providers>
          <ErrorBoundary>
            <AuthGuard>
              <LayoutWrapper>
                {children}
              </LayoutWrapper>
            </AuthGuard>
          </ErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}
