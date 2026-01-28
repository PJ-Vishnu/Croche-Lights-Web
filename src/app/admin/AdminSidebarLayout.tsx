'use client';
import Link from 'next/link';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { AdminSidebarNavigation } from './AdminSidebarNavigation';
import { Logo } from '@/components/Logo';

export default function AdminSidebarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
      router.push('/admin/login');
    } catch (error) {
      console.error("Error signing out: ", error);
      toast({
        variant: 'destructive',
        title: 'Logout Failed',
        description: 'There was an error trying to log you out.',
      });
    }
  };

  return (
    <SidebarProvider>
        <Sidebar>
            <AdminSidebarNavigation onLogout={handleLogout} />
        </Sidebar>
        <SidebarInset>
            <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-4 border-b bg-background px-4 md:hidden">
              <SidebarTrigger />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <Link href="/admin">
                    <Logo />
                </Link>
              </div>
              <div className="w-7 h-7" />
            </header>
            <div className="p-4 sm:p-6 lg:p-8 min-h-screen">
                {children}
            </div>
        </SidebarInset>
    </SidebarProvider>
  );
}
