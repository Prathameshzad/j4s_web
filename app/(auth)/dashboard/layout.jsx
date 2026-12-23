'use client';

import { AppSidebar } from "@/components/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  Button,
} from "@/component/ui/CustomUI"
import { useAuth } from "@/app/context/AuthContext"
import { useRouter, usePathname } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { HelpCircle, Menu } from "lucide-react"
import { ChildSwitcher } from "@/component/dashboard/ChildSwitcher"
import NotificationDropdown from "@/component/dashboard/NotificationDropdown"
import { FeatureProvider, FeatureGate } from "@/app/context/FeatureContext"

export default function DashboardLayout({ children }) {
  const { user, loading, selectedRole, selectedProfile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (!loading && user && selectedRole) {
      // Strict Role-Based Access Control
      const isStaff = selectedRole === 'STAFF';
      
      const staffOnlyRoutes = [
        '/dashboard/notice/add',
        '/dashboard/homework/add',
        '/dashboard/leave/studentLeave',
        '/dashboard/fees'
      ];

      // Check for strict matches and dynamic staff-only routes
      const isStaffOnlyPath = staffOnlyRoutes.some(route => pathname.startsWith(route)) ||
                              (pathname.startsWith('/dashboard/notice/') && pathname !== '/dashboard/notice') ||
                              (pathname.startsWith('/dashboard/exam/') && pathname.includes('/marks'));

      if (isStaffOnlyPath && !isStaff) {
        router.push('/dashboard');
      }
    }
  }, [user, loading, router, selectedRole, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-alt">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent"></div>
      </div>
    );
  }

  // Simple logic to get current page title for breadcrumb
  const getPageTitle = () => {
    if (pathname === '/dashboard') return 'Overview';
    if (pathname.startsWith('/dashboard/payments')) return 'Fees';
    const parts = pathname.split('/');
    const lastPart = parts[parts.length - 1];
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
  };

  return (
    // FeatureProvider loads the features the admin switched on for this school; it reloads when the profile
    // changes (a profile can belong to another school). FeatureGate, around the page below, replaces a
    // switched-off page with a "not part of your plan" message.
    <FeatureProvider profileKey={`${user.id}:${selectedProfile?.userId ?? ''}`}>
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-white">
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line bg-white px-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <SidebarTrigger asChild>
              <Button variant="ghost" size="icon" className="group h-9 w-9 shrink-0 rounded-xl border border-line-strong bg-white hover:bg-surface-alt md:h-10 md:w-10">
                <Menu className="h-4.5 w-4.5 md:h-5 md:w-5 text-ink-soft transition-colors group-hover:text-ink" />
              </Button>
            </SidebarTrigger>
            <div className="flex flex-col min-w-0 overflow-hidden">
              <p className="mb-1 truncate text-xs font-medium leading-none text-muted-ink">
                {selectedRole === 'PARENT' ? 'Parent' : selectedRole === 'STAFF' ? 'Teacher' : 'Student'}
              </p>
              <h2 className="truncate text-base font-bold leading-none text-ink sm:text-lg">{pathname === '/dashboard' ? 'Home' : getPageTitle()}</h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="scale-90 sm:scale-100 origin-right">
              <ChildSwitcher />
            </div>
            
            <div className="flex items-center gap-1 sm:gap-1.5 ml-1 sm:ml-2 border-l border-line pl-1 sm:pl-3">
              <NotificationDropdown />
              <Link
                href="/dashboard/support"
                title="Help & support"
                aria-label="Help & support"
                className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors sm:flex sm:h-9 sm:w-9 ${pathname === "/dashboard/support" ? "bg-sky-soft text-sky" : "text-ink-soft hover:bg-surface-alt"}`}
              >
                <HelpCircle className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
              </Link>
            </div>
          </div>
        </header>

        <main className="w-full flex-1 bg-white">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* No breadcrumbs: like mobile, the top bar carries the page title. */}
            <FeatureGate>{children}</FeatureGate>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
    </FeatureProvider>
  );
}
