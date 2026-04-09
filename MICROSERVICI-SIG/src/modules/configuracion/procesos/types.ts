import type { Edge, Node } from '@xyflow/react';

export type ProcessNodeKind = 'start' | 'task' | 'approval' | 'gateway' | 'end';

export type SimulationNodeStatus = 'pendiente' | 'en_progreso' | 'completado';

export type SimulationRunStatus = 'idle' | 'running' | 'completed';

export interface FormFieldDef {
  id: string;
  label: string;
  type: 'text' | 'number' | 'textarea' | 'select';
  options?: { value: string; label: string }[];
}

export interface NodeFormSchema {
  step: string;
  fields: FormFieldDef[];
}

/** Referencia a documento / repositorio en una tarea SIG (maqueta). */
export interface TaskDocumentRef {
  id: string;
  name: string;
  /** URL o referencia lógica (mock). */
  url?: string;
}

export type SubActivityKind = 'task' | 'document' | 'review' | 'subprocess';

/**
 * Subactividad dentro de una tarea; `children` permite jerarquía arbitraria (capas).
 * `documents` en cada nivel = mismo criterio que `taskDocuments` de la tarea (macro → proceso → …).
 */
export interface ProcessSubActivity {
  id: string;
  title: string;
  kind: SubActivityKind;
  /** Documentos propios de este nivel (opcional). */
  documents?: TaskDocumentRef[];
  children?: ProcessSubActivity[];
  /** Si kind === 'subprocess', proceso del catálogo enlazado. */
  linkedProcessId?: string;
}

export interface ProcessPool {
  id: string;
  name: string;
}

export interface ProcessLane {
  id: string;
  poolId: string;
  name: string;
  y: number;
  height: number;
}

/** Datos embebidos en cada nodo de React Flow */
export interface ProcessDesignerNodeData extends Record<string, unknown> {
  label: string;
  kind: ProcessNodeKind;
  laneId?: string;
  form?: NodeFormSchema;
  /** Inyectado en modo simulación para colorear el nodo */
  simulationStatus?: SimulationNodeStatus;
  /** Documentos de la tarea (solo kind === 'task'). */
  taskDocuments?: TaskDocumentRef[];
  /** Árbol de subactividades (solo kind === 'task'). */
  subActivities?: ProcessSubActivity[];
  /** Proceso del catálogo vinculado como subproceso de esta tarea (opcional). */
  linkedProcessId?: string;
}

export type DesignerNode = Node<ProcessDesignerNodeData>;
export type DesignerEdge = Edge;

export interface StoredProcessDefinition {
  id: string;
  name: string;
  description?: string;
  /** Si es false, se bloquean conexiones entre pools distintos. */
  allowCrossPoolConnections?: boolean;
  /** Si es false, se bloquean conexiones cíclicas (loops). */
  allowLoopConnections?: boolean;
  pools: ProcessPool[];
  lanes: ProcessLane[];
  nodes: DesignerNode[];
  edges: DesignerEdge[];
  updatedAt: string;
}

export interface SimulationState {
  runStatus: SimulationRunStatus;
  currentStepId: string | null;
  nodeStatuses: Record<string, SimulationNodeStatus>;
}
