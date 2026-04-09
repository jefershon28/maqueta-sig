import { motion } from 'motion/react';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from './ui/utils';
import { SidebarNav } from './layout/SidebarNav';

export function Sidebar({ className }: { className?: string }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 240 }}
      transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        'relative flex h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground',
        className,
      )}
      aria-label="Barra lateral"
    >
      <div className="flex h-14 items-center justify-center border-b border-sidebar-border sm:h-16">
        {!collapsed ? (
          <motion.span
            initial={false}
            animate={{ opacity: 1 }}
            className="px-2 text-center text-base font-semibold tracking-tight text-sidebar-foreground"
          >
            SIG Constructor
          </motion.span>
        ) : (
          <div
            className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground shadow-md"
            aria-hidden
          >
            S
          </div>
        )}
      </div>

      <SidebarNav collapsed={collapsed} />

      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
        className="absolute -right-3 top-20 hidden size-7 items-center justify-center rounded-full border border-sidebar-border bg-sidebar-accent text-sidebar-foreground/80 shadow-sm transition-colors hover:bg-sidebar-accent/80 hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring md:flex"
      >
        {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
      </button>

      <div className="mt-auto border-t border-sidebar-border p-3 sm:p-4">
        <div
          className={cn(
            'text-center text-[10px] leading-tight text-sidebar-foreground/45 sm:text-xs',
            collapsed && 'hidden',
          )}
        >
          ISO 9001:2015 · ISO 45001:2018
        </div>
      </div>
    </motion.aside>
  );
}
