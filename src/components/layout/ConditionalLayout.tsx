'use client';

import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen">
      {!isAdminPage && <Header />}
      <div className={isAdminPage ? 'bg-muted/40' : ''}>
        <main className="flex-grow">{children}</main>
      </div>
      {!isAdminPage && <Footer />}
    </div>
  );
}
