import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/dashboard/Sidebar';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import { Sheet, SheetContent } from '../components/ui/sheet';

export default function DashboardLayout() {
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  return (
    <div className="min-h-screen bg-background lg:flex">
      <Sidebar collapsed={sidebarCollapsed} onToggleCollapsed={() => setSidebarCollapsed((value) => !value)} className="fixed inset-y-0 left-0 z-40 hidden lg:flex" />
      <Sheet open={navigationOpen} onOpenChange={setNavigationOpen}>
        <SheetContent className="p-0 lg:hidden"><Sidebar className="w-full border-r-0" onNavigate={() => setNavigationOpen(false)} /></SheetContent>
      </Sheet>
      <div className={sidebarCollapsed ? 'min-w-0 flex-1 transition-[padding] duration-200 ease-out lg:pl-[4.5rem]' : 'min-w-0 flex-1 transition-[padding] duration-200 ease-out lg:pl-64'}>
        <DashboardHeader onOpenNavigation={() => setNavigationOpen(true)} collapsed={sidebarCollapsed} onToggleCollapsed={() => setSidebarCollapsed((value) => !value)} />
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
