import { useState } from 'react';
import { Bell, ChevronDown, Menu, UserCog, User } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { notifications } from '../../data/mockData';
import { cn } from './ui/utils';
import { usePageHeaderMeta } from '../hooks/usePageHeaderMeta';

type HeaderProps = {
  onOpenMobileNav?: () => void;
};

export function Header({ onOpenMobileNav }: HeaderProps) {
  const [currentRole, setCurrentRole] = useState<'Colaborador' | 'Aprobador SIG'>('Colaborador');
  const unreadCount = notifications.filter((n) => n.unread).length;
  const { pageTitle, pageDescription } = usePageHeaderMeta();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 sm:h-16 sm:px-4 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0 md:hidden"
          onClick={onOpenMobileNav}
          aria-label="Abrir menú de navegación"
        >
          <Menu className="size-5" />
        </Button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg lg:text-xl">
            {pageTitle}
          </h1>
          <p className="hidden text-sm text-muted-foreground sm:line-clamp-1 md:block">{pageDescription}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5 border-border px-2 sm:px-3">
              <UserCog className="size-4 shrink-0 sm:hidden" aria-hidden />
              <span className="hidden max-w-[120px] truncate text-sm sm:inline lg:max-w-none">
                {currentRole}
              </span>
              <ChevronDown className="size-3.5 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Cambiar rol</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setCurrentRole('Colaborador')}>
              <span className={cn(currentRole === 'Colaborador' && 'font-semibold')}>Colaborador</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setCurrentRole('Aprobador SIG')}>
              <span className={cn(currentRole === 'Aprobador SIG' && 'font-semibold')}>Aprobador SIG</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative shrink-0" aria-label="Notificaciones">
              <Bell className="size-5" />
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center p-0 text-[10px]"
                >
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[min(100vw-2rem,20rem)] p-0" align="end">
            <div className="border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold">Notificaciones</h2>
            </div>
            <div className="max-h-80 overflow-auto">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    'border-b border-border px-4 py-3 transition-colors last:border-b-0 hover:bg-muted/60',
                    notification.unread && 'bg-primary/5',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-foreground">{notification.message}</p>
                    {notification.unread && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{notification.time}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-border bg-muted/50 p-2">
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground">
                Ver todas
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Menú de usuario">
              <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 text-xs font-semibold text-primary-foreground shadow-sm">
                JD
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div>
                <p className="font-semibold">Juan Díaz</p>
                <p className="text-xs font-normal text-muted-foreground">juan.diaz@constructor.com</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 size-4" />
              Mi perfil
            </DropdownMenuItem>
            <DropdownMenuItem>Cerrar sesión</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
