import { useMatches, useParams, useLocation } from 'react-router';
import type { RoutePageMeta } from '../config/routeMeta';
import { processes } from '../../data/mockData';

const defaultMeta: RoutePageMeta = {
  pageTitle: 'Sistema Integrado de Gestión',
  pageDescription: 'Gestión de procesos y documentación',
};

export function usePageHeaderMeta(): RoutePageMeta {
  const matches = useMatches();
  const params = useParams();
  const { pathname } = useLocation();
  const leaf = matches[matches.length - 1];
  const handle = leaf?.handle as Partial<RoutePageMeta> | undefined;

  if (pathname === '/settings/procesos') {
    return {
      pageTitle: 'Configuración · Procesos',
      pageDescription: handle?.pageDescription ?? 'Process Designer Service — modelado y simulación',
    };
  }

  if (pathname.startsWith('/process/') && params.id) {
    const process = processes.find((p) => p.id === params.id);
    return {
      pageTitle: process?.name ?? 'Proceso',
      pageDescription: handle?.pageDescription ?? 'Diagrama BPM — vista por swimlanes',
    };
  }

  if (handle?.pageTitle && handle?.pageDescription) {
    return { pageTitle: handle.pageTitle, pageDescription: handle.pageDescription };
  }

  return defaultMeta;
}
