'use client';

import Link from 'next/link';
import { SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, useSidebar } from "@/components/ui/sidebar";
import { LayoutDashboard, Package, Settings, Tag, LogOut, FileText, Mail } from "lucide-react";
import { Logo } from '@/components/Logo';

export function AdminSidebarNavigation({ onLogout }: { onLogout: () => Promise<void> }) {
  const { setOpenMobile } = useSidebar();

  const handleLinkClick = () => {
    setOpenMobile(false);
  };
  
  const handleLogoutClick = () => {
    setOpenMobile(false);
    onLogout();
  };

  return (
    <>
      <SidebarHeader>
          <div className="p-4">
              <Link href="/">
                  <Logo />
              </Link>
          </div>
      </SidebarHeader>
      <SidebarContent>
      <SidebarMenu>
          <SidebarMenuItem>
              <SidebarMenuButton asChild onClick={handleLinkClick}>
                  <Link href="/admin">
                      <LayoutDashboard />
                      <span>Dashboard</span>
                  </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
              <SidebarMenuButton asChild onClick={handleLinkClick}>
                  <Link href="/admin/products">
                      <Package />
                      <span>Products</span>
                  </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
              <SidebarMenuButton asChild onClick={handleLinkClick}>
                  <Link href="/admin/categories">
                      <Tag />
                      <span>Categories</span>
                  </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
              <SidebarMenuButton asChild onClick={handleLinkClick}>
                  <Link href="/admin/content">
                      <FileText />
                      <span>Content</span>
                  </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild onClick={handleLinkClick}>
                  <Link href="/admin/subscribers">
                      <Mail />
                      <span>Subscribers</span>
                  </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
              <SidebarMenuButton asChild onClick={handleLinkClick}>
                  <Link href="/admin/settings">
                      <Settings />
                      <span>Settings</span>
                  </Link>
              </SidebarMenuButton>
          </SidebarMenuItem>
      </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
          <SidebarMenu>
              <SidebarMenuItem>
                  <SidebarMenuButton onClick={handleLogoutClick}>
                      <LogOut />
                      <span>Logout</span>
                  </SidebarMenuButton>
              </SidebarMenuItem>
          </SidebarMenu>
      </SidebarFooter>
    </>
  )
}
