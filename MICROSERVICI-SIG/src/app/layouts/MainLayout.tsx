import { useState } from 'react';
import { Outlet } from 'react-router';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { Sheet, SheetContent } from '../components/ui/sheet';
import { SidebarNav } from '../components/layout/SidebarNav';
import { cn } from '../components/ui/utils';

export function MainLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full min-w-0 overflow-hidden bg-background">
      <Sidebar className="hidden md:flex" />

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent
          side="left"
          className={cn(
            'flex w-[min(100%,280px)] flex-col border-sidebar-border bg-sidebar p-0 text-sidebar-foreground',
            'data-[state=open]:duration-300',
          )}
        >
          <div className="flex h-14 items-center border-b border-sidebar-border px-4 sm:h-16">
            <span className="text-lg font-semibold tracking-tight">SIG Constructor</span>
          </div>
          <SidebarNav onNavigate={() => setMobileNavOpen(false)} />
          <div className="mt-auto border-t border-sidebar-border p-4 text-center text-xs text-sidebar-foreground/45">
            ISO 9001:2015 · ISO 45001:2018
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main className="min-h-0 flex-1 overflow-auto bg-muted/40">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
