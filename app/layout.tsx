import type { Metadata } from 'next';
import './globals.css';
import Navigation from '@/components/Navigation';

export const metadata: Metadata = {
  title: 'SpendWise — Expense Tracker',
  description: 'Track your expenses, visualize spending patterns, and manage your personal finances.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Navigation />
          {/* Main content area — offset for sidebar on desktop, top bar on mobile */}
          <main className="flex-1 lg:ml-64 pt-16 lg:pt-0 pb-20 lg:pb-0 min-h-screen">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
