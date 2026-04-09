export interface Process {
  id: string;
  name: string;
  category: 'strategic' | 'operational' | 'support';
  color: string;
  icon?: string;
}

export interface Document {
  id: string;
  name: string;
  type: 'PC' | 'PRO' | 'FO';
  status: 'pending' | 'approved';
  version: string;
  lastModified: string;
  modifiedBy: string;
  history: {
    version: string;
    date: string;
    author: string;
    changes: string;
  }[];
}

export interface SubActivity {
  id: string;
  name: string;
  description: string;
  responsible: string;
}

export type ActivityKind = 'task' | 'event' | 'gateway' | 'subprocess';

export interface Activity {
  id: string;
  name: string;
  type: ActivityKind;
  /** Eventos BPMN */
  eventType?: 'start' | 'end' | 'intermediate';
  gatewayType?: 'exclusive' | 'parallel' | 'inclusive';
  swimlane: string;
  position: { x: number; y: number };
  documentIds: string[];
  subActivities?: SubActivity[];
  /** Subproceso embebido (descomposición tipo Bizagi/BPMN) */
  embeddedDetail?: ProcessDetail;
  /** Referencia a otro proceso del mapa (subproceso reutilizable) */
  reusableRef?: string;
}

export interface ProcessDetail {
  processId: string;
  swimlanes: string[];
  activities: Activity[];
  connections: { id: string; from: string; to: string }[];
  /** Documentos vinculados a este nivel del diagrama (macro/proceso/subproceso) */
  documentIds?: string[];
}

export const processes: Process[] = [
  // Estratégicos
  { id: 'strategic-1', name: 'Alta Dirección', category: 'strategic', color: '#1e3a8a' },
  { id: 'strategic-2', name: 'Sistema Integrado de Gestión', category: 'strategic', color: '#1e40af' },
  
  // Operativos
  { id: 'operational-1', name: 'Gestión Comercial', category: 'operational', color: '#059669' },
  { id: 'operational-2', name: 'Oficina Técnica', category: 'operational', color: '#10b981' },
  { id: 'operational-3', name: 'Operaciones', category: 'operational', color: '#34d399' },
  
  // Apoyo
  { id: 'support-1', name: 'Logística', category: 'support', color: '#475569' },
  { id: 'support-2', name: 'Recursos Humanos', category: 'support', color: '#64748b' },
  { id: 'support-3', name: 'Tecnología de la Información', category: 'support', color: '#94a3b8' },
];

export const mockDocuments: Document[] = [
  {
    id: 'doc-1',
    name: 'Procedimiento de Ejecución de Obras',
    type: 'PRO',
    status: 'approved',
    version: 'v2.3',
    lastModified: '2026-02-15',
    modifiedBy: 'Juan Pérez',
    history: [
      { version: 'v2.3', date: '2026-02-15', author: 'Juan Pérez', changes: 'Actualización de normativa ISO 9001:2015' },
      { version: 'v2.2', date: '2026-01-10', author: 'María González', changes: 'Corrección de diagramas de flujo' },
      { version: 'v2.1', date: '2025-12-05', author: 'Carlos Ruiz', changes: 'Incorporación de checklist SSOMA' },
    ]
  },
  {
    id: 'doc-2',
    name: 'Política de Calidad y Seguridad',
    type: 'PC',
    status: 'approved',
    version: 'v1.5',
    lastModified: '2026-03-01',
    modifiedBy: 'Directorio',
    history: [
      { version: 'v1.5', date: '2026-03-01', author: 'Directorio', changes: 'Actualización anual de objetivos estratégicos' },
      { version: 'v1.4', date: '2025-03-01', author: 'Gerencia General', changes: 'Inclusión de política ambiental' },
    ]
  },
  {
    id: 'doc-3',
    name: 'Formato de Inspección de Seguridad',
    type: 'FO',
    status: 'pending',
    version: 'v1.0-borrador',
    lastModified: '2026-03-18',
    modifiedBy: 'Ana Torres',
    history: [
      { version: 'v1.0-borrador', date: '2026-03-18', author: 'Ana Torres', changes: 'Creación inicial del formato' },
    ]
  },
  {
    id: 'doc-4',
    name: 'Procedimiento de Compras',
    type: 'PRO',
    status: 'approved',
    version: 'v3.1',
    lastModified: '2026-02-20',
    modifiedBy: 'Roberto Sánchez',
    history: [
      { version: 'v3.1', date: '2026-02-20', author: 'Roberto Sánchez', changes: 'Incorporación de módulo de proveedores certificados' },
    ]
  },
];

/** Mini diagrama embebido de ejemplo (subproceso en plantilla default) */
const defaultEmbeddedSubprocess: ProcessDetail = {
  processId: 'embedded',
  swimlanes: ['Proyectos'],
  documentIds: [],
  activities: [
    {
      id: 'emb-in',
      name: 'Inicio',
      type: 'event',
      eventType: 'start',
      swimlane: 'Proyectos',
      position: { x: 32, y: 22 },
      documentIds: [],
    },
    {
      id: 'emb-task',
      name: 'Revisión documental',
      type: 'task',
      swimlane: 'Proyectos',
      position: { x: 160, y: 14 },
      documentIds: ['doc-2'],
    },
    {
      id: 'emb-out',
      name: 'Fin',
      type: 'event',
      eventType: 'end',
      swimlane: 'Proyectos',
      position: { x: 400, y: 22 },
      documentIds: [],
    },
  ],
  connections: [
    { id: 'emb-c1', from: 'emb-in', to: 'emb-task' },
    { id: 'emb-c2', from: 'emb-task', to: 'emb-out' },
  ],
};

// Datos específicos para el proceso de Operaciones (según imagen)
const operacionesActivities: Activity[] = [
  // PROYECTOS - Fila superior
  { id: 'op-inicio-proyectos', name: 'Inicio', type: 'event', swimlane: 'Proyectos', position: { x: 50, y: 20 }, documentIds: [], subActivities: [] },
  { id: 'op-licitacion', name: 'Licitación', type: 'task', swimlane: 'Proyectos', position: { x: 150, y: 10 }, documentIds: ['doc-1', 'doc-2'], subActivities: [] },
  { id: 'op-planificacion', name: 'Planificación de proyectos', type: 'task', swimlane: 'Proyectos', position: { x: 350, y: 10 }, documentIds: ['doc-2'], subActivities: [] },
  { id: 'op-control-seg', name: 'Control y seguimiento', type: 'task', swimlane: 'Proyectos', position: { x: 550, y: 10 }, documentIds: ['doc-1'], subActivities: [] },
  { id: 'op-cierre-proy', name: 'Cierre de proyectos', type: 'task', swimlane: 'Proyectos', position: { x: 750, y: 10 }, documentIds: ['doc-1', 'doc-2'], subActivities: [] },
  { id: 'op-fin-proyectos', name: 'Fin del proyecto', type: 'event', swimlane: 'Proyectos', position: { x: 930, y: 20 }, documentIds: [], subActivities: [] },
  
  // PROCURA - Fila media-superior
  { id: 'op-solicitud-req', name: 'Solicitud de requerimiento', type: 'event', swimlane: 'Procura', position: { x: 50, y: 20 }, documentIds: [], subActivities: [] },
  { id: 'op-gestion-req', name: 'Gestión de requerimiento', type: 'task', swimlane: 'Procura', position: { x: 150, y: 10 }, documentIds: ['doc-4'], subActivities: [] },
  { id: 'op-activos-fijos', name: 'Activos fijos', type: 'task', swimlane: 'Procura', position: { x: 350, y: 10 }, documentIds: ['doc-4'], subActivities: [] },
  { id: 'op-atencion-almacen', name: 'Atención de almacén', type: 'task', swimlane: 'Procura', position: { x: 350, y: 100 }, documentIds: ['doc-4', 'doc-1'], subActivities: [] },
  { id: 'op-atencion-compras', name: 'Atención de compras', type: 'task', swimlane: 'Procura', position: { x: 550, y: 10 }, documentIds: ['doc-4'], subActivities: [] },
  { id: 'op-liquidacion-resarcimiento', name: 'Liquidación de resarcimiento', type: 'task', swimlane: 'Procura', position: { x: 750, y: 10 }, documentIds: ['doc-1'], subActivities: [] },
  { id: 'op-fin-procura', name: 'Fin', type: 'event', swimlane: 'Procura', position: { x: 930, y: 20 }, documentIds: [], subActivities: [] },
  
  // SSOMA - Fila media-inferior
  { id: 'op-licitacion-obtenida', name: 'Licitación obtenida', type: 'event', swimlane: 'SSOMA', position: { x: 50, y: 20 }, documentIds: [], subActivities: [] },
  { id: 'op-preparacion-admin', name: 'Preparación administrativa', type: 'task', swimlane: 'SSOMA', position: { x: 150, y: 10 }, documentIds: ['doc-3'], subActivities: [] },
  { id: 'op-planificados-recursos', name: 'Planificados y recursos', type: 'task', swimlane: 'SSOMA', position: { x: 350, y: 10 }, documentIds: ['doc-3'], subActivities: [] },
  { id: 'op-implementacion-ssoma', name: 'Implementación SSOMA', type: 'task', swimlane: 'SSOMA', position: { x: 550, y: 10 }, documentIds: ['doc-3', 'doc-2'], subActivities: [] },
  { id: 'op-evaluacion-ssoma', name: 'Evaluación SSOMA', type: 'task', swimlane: 'SSOMA', position: { x: 750, y: 10 }, documentIds: ['doc-3'], subActivities: [] },
  { id: 'op-fin-ssoma', name: 'Fin', type: 'event', swimlane: 'SSOMA', position: { x: 930, y: 20 }, documentIds: [], subActivities: [] },
  
  // CONSTRUCCIÓN - Fila inferior
  { id: 'op-inicio-actividades', name: 'Inicio de actividades', type: 'event', swimlane: 'Construcción', position: { x: 50, y: 20 }, documentIds: [], subActivities: [] },
  { id: 'op-preparacion-obra', name: 'Preparación para la ejecución de obra', type: 'task', swimlane: 'Construcción', position: { x: 150, y: 10 }, documentIds: ['doc-1'], subActivities: [] },
  { id: 'op-ejecucion-obra', name: 'Ejecución de obra', type: 'task', swimlane: 'Construcción', position: { x: 350, y: 10 }, documentIds: ['doc-1', 'doc-2', 'doc-3'], subActivities: [] },
  { id: 'op-supervision-obra', name: 'Supervisión y control de obra', type: 'task', swimlane: 'Construcción', position: { x: 550, y: 10 }, documentIds: ['doc-1', 'doc-2'], subActivities: [] },
  { id: 'op-seguridad-ambiente', name: 'Seguridad y medio ambiente', type: 'task', swimlane: 'Construcción', position: { x: 750, y: 10 }, documentIds: ['doc-3', 'doc-2'], subActivities: [] },
  { id: 'op-cierre-tecnico', name: 'Cierre técnico de obra', type: 'task', swimlane: 'Construcción', position: { x: 950, y: 10 }, documentIds: ['doc-1'], subActivities: [] },
  { id: 'op-fin-construccion', name: 'Fin', type: 'event', swimlane: 'Construcción', position: { x: 1130, y: 20 }, documentIds: [], subActivities: [] },
];

const operacionesConnections = [
  // PROYECTOS
  { id: 'conn-1', from: 'op-inicio-proyectos', to: 'op-licitacion' },
  { id: 'conn-2', from: 'op-licitacion', to: 'op-planificacion' },
  { id: 'conn-3', from: 'op-planificacion', to: 'op-control-seg' },
  { id: 'conn-4', from: 'op-control-seg', to: 'op-cierre-proy' },
  { id: 'conn-5', from: 'op-cierre-proy', to: 'op-fin-proyectos' },
  
  // PROCURA
  { id: 'conn-6', from: 'op-solicitud-req', to: 'op-gestion-req' },
  { id: 'conn-7', from: 'op-gestion-req', to: 'op-planificacion' }, // Cross-lane
  { id: 'conn-8', from: 'op-planificacion', to: 'op-activos-fijos' }, // Cross-lane
  { id: 'conn-9', from: 'op-activos-fijos', to: 'op-atencion-almacen' },
  { id: 'conn-10', from: 'op-atencion-almacen', to: 'op-atencion-compras' },
  { id: 'conn-11', from: 'op-atencion-compras', to: 'op-liquidacion-resarcimiento' },
  { id: 'conn-12', from: 'op-liquidacion-resarcimiento', to: 'op-fin-procura' },
  { id: 'conn-13', from: 'op-atencion-compras', to: 'op-cierre-proy' }, // Cross-lane up
  { id: 'conn-14', from: 'op-atencion-almacen', to: 'op-implementacion-ssoma' }, // Cross-lane down
  
  // SSOMA
  { id: 'conn-15', from: 'op-licitacion-obtenida', to: 'op-preparacion-admin' },
  { id: 'conn-16', from: 'op-preparacion-admin', to: 'op-planificados-recursos' },
  { id: 'conn-17', from: 'op-planificados-recursos', to: 'op-implementacion-ssoma' },
  { id: 'conn-18', from: 'op-implementacion-ssoma', to: 'op-evaluacion-ssoma' },
  { id: 'conn-19', from: 'op-evaluacion-ssoma', to: 'op-fin-ssoma' },
  { id: 'conn-20', from: 'op-implementacion-ssoma', to: 'op-supervision-obra' }, // Cross-lane down
  { id: 'conn-21', from: 'op-preparacion-admin', to: 'op-ejecucion-obra' }, // Cross-lane down
  
  // CONSTRUCCIÓN
  { id: 'conn-22', from: 'op-inicio-actividades', to: 'op-preparacion-obra' },
  { id: 'conn-23', from: 'op-preparacion-obra', to: 'op-ejecucion-obra' },
  { id: 'conn-24', from: 'op-preparacion-obra', to: 'op-planificados-recursos' }, // Cross-lane up (dashed)
  { id: 'conn-25', from: 'op-ejecucion-obra', to: 'op-supervision-obra' },
  { id: 'conn-26', from: 'op-supervision-obra', to: 'op-seguridad-ambiente' },
  { id: 'conn-27', from: 'op-seguridad-ambiente', to: 'op-cierre-tecnico' },
  { id: 'conn-28', from: 'op-cierre-tecnico', to: 'op-fin-construccion' },
  { id: 'conn-29', from: 'op-evaluacion-ssoma', to: 'op-seguridad-ambiente' }, // Cross-lane down
];

export const processDetails: Record<string, ProcessDetail> = {
  'operational-3': {
    // Operaciones
    processId: 'operational-3',
    swimlanes: ['Proyectos', 'Procura', 'SSOMA', 'Construcción'],
    documentIds: ['doc-2'],
    activities: operacionesActivities,
    connections: operacionesConnections,
  },
  'default': {
    processId: 'default',
    swimlanes: ['Proyectos', 'Procura', 'SSOMA', 'Construcción'],
    documentIds: [],
    activities: [
      { id: 'act-start', name: 'Inicio', type: 'event', eventType: 'start', swimlane: 'Proyectos', position: { x: 50, y: 50 }, documentIds: [], subActivities: [] },
      { id: 'act-1', name: 'Planificación del Proyecto', type: 'task', swimlane: 'Proyectos', position: { x: 150, y: 30 }, documentIds: ['doc-1', 'doc-2'], subActivities: [] },
      {
        id: 'act-sp',
        name: 'Validación documental',
        type: 'subprocess',
        swimlane: 'Proyectos',
        position: { x: 340, y: 26 },
        documentIds: ['doc-2'],
        embeddedDetail: defaultEmbeddedSubprocess,
      },
      { id: 'act-2', name: 'Adquisición de Materiales', type: 'task', swimlane: 'Procura', position: { x: 520, y: 30 }, documentIds: ['doc-4'], subActivities: [] },
      { id: 'act-3', name: 'Inspección de Seguridad', type: 'task', swimlane: 'SSOMA', position: { x: 700, y: 30 }, documentIds: ['doc-3'], subActivities: [] },
      { id: 'act-4', name: 'Ejecución de Obra', type: 'task', swimlane: 'Construcción', position: { x: 880, y: 30 }, documentIds: ['doc-1'], subActivities: [] },
      { id: 'act-end', name: 'Fin', type: 'event', eventType: 'end', swimlane: 'Construcción', position: { x: 1080, y: 50 }, documentIds: [], subActivities: [] },
    ],
    connections: [
      { id: 'conn-1', from: 'act-start', to: 'act-1' },
      { id: 'conn-1b', from: 'act-1', to: 'act-sp' },
      { id: 'conn-2', from: 'act-sp', to: 'act-2' },
      { id: 'conn-3', from: 'act-2', to: 'act-3' },
      { id: 'conn-4', from: 'act-3', to: 'act-4' },
      { id: 'conn-5', from: 'act-4', to: 'act-end' },
    ],
  },
};

// Legacy exports (para compatibilidad)
export const activities: Activity[] = processDetails['default'].activities;
export const swimlanes = processDetails['default'].swimlanes;

export const notifications = [
  { id: '1', message: 'Nueva versión del PRO-005 pendiente de aprobación', time: 'Hace 5 min', unread: true },
  { id: '2', message: 'Auditoría interna programada para el 25/03/2026', time: 'Hace 2 horas', unread: true },
  { id: '3', message: 'Documento PC-001 aprobado por Gerencia', time: 'Ayer', unread: false },
];