import { Link, useLocation } from 'react-router';
import { cn } from '../ui/utils';
import { NAV_ITEMS } from '../../config/navigation';

type SidebarNavProps = {
  collapsed?: boolean;
  /** Close mobile sheet after navigation */
  onNavigate?: () => void;
  className?: string;
};

export function SidebarNav({ collapsed = false, onNavigate, className }: SidebarNavProps) {
  const location = useLocation();

  return (
    <nav aria-label="Principal" className={cn('flex-1 py-4 md:py-6', className)}>
      <ul className="space-y-1 px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.isActive(location.pathname);
          return (
            <li key={item.id}>
              <Link
                to={item.path}
                onClick={onNavigate}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar',
                  active
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-black/15'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
