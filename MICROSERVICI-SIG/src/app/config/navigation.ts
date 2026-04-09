import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  Network,
  Settings,
} from 'lucide-react';

export type NavItem = {
  id: string;
  name: string;
  icon: LucideIcon;
  path: string;
  /** Highlight when pathname matches this item */
  isActive: (pathname: string) => boolean;
};

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'process-map',
    name: 'Mapa de Procesos',
    icon: Network,
    path: '/',
    isActive: (p) => p === '/' || p.startsWith('/process/'),
  },
  {
    id: 'biblioteca',
    name: 'Biblioteca Documental',
    icon: BookOpen,
    path: '/biblioteca',
    isActive: (p) => p === '/biblioteca' || p.startsWith('/biblioteca/'),
  },
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: LayoutDashboard,
    path: '/dashboard',
    isActive: (p) => p === '/dashboard',
  },
  {
    id: 'audits',
    name: 'Auditorías',
    icon: ClipboardCheck,
    path: '/audits',
    isActive: (p) => p === '/audits',
  },
  {
    id: 'risks',
    name: 'Riesgos',
    icon: AlertTriangle,
    path: '/risks',
    isActive: (p) => p === '/risks',
  },
  {
    id: 'settings',
    name: 'Configuración',
    icon: Settings,
    path: '/settings',
    isActive: (p) => p === '/settings' || p.startsWith('/settings/'),
  },
];
