import { createBrowserRouter } from 'react-router';
import type { RoutePageMeta } from './config/routeMeta';
import { MainLayout } from './layouts/MainLayout';
import { ProcessMapPage } from './pages/ProcessMapPage';
import { ProcessDetailPage } from './pages/ProcessDetailPage';
import { BibliotecaDocumentalPage } from './pages/BibliotecaDocumentalPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { SettingsHomePage } from './pages/SettingsHomePage';
import { ProcessDesignerRoute } from '../modules/configuracion/procesos/ProcessDesignerRoute';

const mapaMeta: RoutePageMeta = {
  pageTitle: 'Mapa de procesos',
  pageDescription: 'Vista jerárquica del SIG — explora y edita la estructura de macroprocesos',
};

const bibliotecaMeta: RoutePageMeta = {
  pageTitle: 'Biblioteca documental',
  pageDescription: 'Documentos aprobados y trazables del sistema',
};

const dashboardMeta: RoutePageMeta = {
  pageTitle: 'Dashboard',
  pageDescription: 'Indicadores y resumen ejecutivo del SIG',
};

const auditsMeta: RoutePageMeta = {
  pageTitle: 'Auditorías',
  pageDescription: 'Programación y seguimiento de auditorías',
};

const risksMeta: RoutePageMeta = {
  pageTitle: 'Riesgos',
  pageDescription: 'Identificación y tratamiento de riesgos',
};

const settingsMeta: RoutePageMeta = {
  pageTitle: 'Configuración',
  pageDescription: 'Preferencias del sistema y de la organización',
};

const processDesignerMeta: RoutePageMeta = {
  pageTitle: 'Process Designer',
  pageDescription: 'Diseño y simulación de procesos de negocio (microservicio mock)',
};

const processDetailMeta: RoutePageMeta = {
  pageTitle: '',
  pageDescription: 'Diagrama BPM — vista por swimlanes',
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <ProcessMapPage />, handle: mapaMeta },
      { path: 'process/:id', element: <ProcessDetailPage />, handle: processDetailMeta },
      { path: 'biblioteca', element: <BibliotecaDocumentalPage />, handle: bibliotecaMeta },
      { path: 'dashboard', element: <PlaceholderPage />, handle: dashboardMeta },
      { path: 'audits', element: <PlaceholderPage />, handle: auditsMeta },
      { path: 'risks', element: <PlaceholderPage />, handle: risksMeta },
      { path: 'settings', element: <SettingsHomePage />, handle: settingsMeta },
      { path: 'settings/procesos', element: <ProcessDesignerRoute />, handle: processDesignerMeta },
    ],
  },
]);
