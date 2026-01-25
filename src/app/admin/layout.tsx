'use client';

import { usePathname } from 'next/navigation';
import { AuthGuard } from './AuthGuard';
import AdminSidebarLayout from './AdminSidebarLayout';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // The login page should not have the admin sidebar layout
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <AuthGuard>
      <AdminSidebarLayout>{children}</AdminSidebarLayout>
    </AuthGuard>
  );
}
