import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileDrawer } from './MobileDrawer';
import { Toaster } from '@/components/ui/Toaster';

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto flex w-full max-w-[1600px] lg:gap-5 lg:p-4">
        <Sidebar className="sticky top-4 hidden h-[calc(100vh-2rem)] rounded-2xl lg:flex" />
        <main className="relative min-w-0 flex-1 pb-16 lg:rounded-2xl lg:border lg:border-ink-200/60 lg:bg-[#FBFAFE] lg:pb-6">
          <Topbar onOpenMenu={() => setMenuOpen(true)} />
          <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      <Toaster />
    </div>
  );
}
