import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { MarkerType } from '@xyflow/react';
import type {
  DesignerEdge,
  DesignerNode,
  ProcessLane,
  ProcessNodeKind,
  SimulationState,
  StoredProcessDefinition,
} from './types';
import { createSeedProcesses } from './mockSeed';
import { advanceSimulation, resetSimulation, startSimulation } from './simulationEngine';

const STORAGE_KEY = 'sig-process-designer-service';
const LANE_TOP_OFFSET = 70;

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

interface ProcessDesignerContextValue {
  loadStatus: LoadStatus;
  loadError: string | null;
  processes: StoredProcessDefinition[];
  selectedProcess: StoredProcessDefinition | null;
  selectedProcessId: string | null;
  selectedNodeId: string | null;
  mode: 'design' | 'simulate';
  /** Datos de formulario guardados por id de nodo (simulación / diseño) */
  formDataByNodeId: Record<string, Record<string, string | number>>;
  selectProcess: (id: string | null) => void;
  selectNode: (id: string | null) => void;
  setMode: (m: 'design' | 'simulate') => void;
  createProcess: (name: string, description?: string) => void;
  renameProcess: (id: string, name: string, description?: string) => void;
  deleteProcess: (id: string) => void;
  commitFlow: (nodes: DesignerNode[], edges: DesignerEdge[]) => void;
  /** Fusiona datos en un nodo (p. ej. desde el panel derecho) y fuerza resincronización del lienzo. */
  patchNodeData: (nodeId: string, data: Partial<DesignerNode['data']>) => void;
  flowSyncKey: number;
  /** Estado expuesto para pintar nodos en modo simulación */
  simulation: SimulationState;
  startProcessRun: () => { error?: string };
  advanceProcessRun: () => { error?: string; message?: string };
  resetProcessRun: () => void;
  saveNodeFormData: (nodeId: string, values: Record<string, string | number>) => void;
  addLaneToSelectedProcess: (name?: string) => void;
  renameMainPoolInSelectedProcess: (name: string) => void;
  renameLaneInSelectedProcess: (laneId: string, name: string) => void;
  reorderLanesInSelectedProcess: (sourceLaneId: string, targetLaneId: string) => void;
  resizeLaneInSelectedProcess: (laneId: string, nextHeight: number) => void;
  deleteLaneInSelectedProcess: (laneId: string) => { error?: string };
  setAllowCrossPoolConnectionsInSelectedProcess: (allow: boolean) => void;
  setAllowLoopConnectionsInSelectedProcess: (allow: boolean) => void;
}

const ProcessDesignerContext = createContext<ProcessDesignerContextValue | undefined>(undefined);

function normalizeLoaded(raw: unknown): StoredProcessDefinition[] {
  if (!Array.isArray(raw)) return createSeedProcesses();
  return (raw as StoredProcessDefinition[]).map((p) => {
    const pools = p.pools?.length ? p.pools : [{ id: `pool-${p.id}`, name: 'Proceso principal' }];
    const lanes: ProcessLane[] = p.lanes?.length
      ? p.lanes
      : [{ id: `lane-${p.id}-1`, poolId: pools[0].id, name: 'General', y: LANE_TOP_OFFSET, height: 170 }];
    return {
      ...p,
      allowCrossPoolConnections: p.allowCrossPoolConnections ?? false,
      allowLoopConnections: p.allowLoopConnections ?? true,
      pools,
      lanes,
      nodes: p.nodes.map((n) => ({
        ...n,
        data: { ...n.data, laneId: n.data.laneId ?? lanes[0]?.id },
      })),
    };
  });
}

export function ProcessDesignerProvider({ children }: { children: ReactNode }) {
  const clampYByLane = useCallback((nodeY: number, laneY: number, laneHeight: number) => {
    return Math.max(laneY + 16, Math.min(nodeY, laneY + laneHeight - 50));
  }, []);

  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [processes, setProcesses] = useState<StoredProcessDefinition[]>([]);
  const [selectedProcessId, setSelectedProcessId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [mode, setMode] = useState<'design' | 'simulate'>('design');
  const [formDataByNodeId, setFormDataByNodeId] = useState<
    Record<string, Record<string, string | number>>
  >({});
  const [simulation, setSimulation] = useState<SimulationState>(() => resetSimulation());
  const [flowSyncKey, setFlowSyncKey] = useState(0);

  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    setLoadStatus('loading');
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { processes?: unknown };
        setProcesses(normalizeLoaded(parsed.processes));
      } else {
        setProcesses(createSeedProcesses());
      }
      setLoadStatus('ready');
    } catch {
      setLoadError('No se pudo leer el almacenamiento local. Se usarán datos por defecto.');
      setProcesses(createSeedProcesses());
      setLoadStatus('ready');
    }
  }, []);

  useEffect(() => {
    if (loadStatus !== 'ready') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ processes }));
    } catch {
      /* quota */
    }
  }, [processes, loadStatus]);

  const selected = useMemo(
    () => processes.find((p) => p.id === selectedProcessId) ?? null,
    [processes, selectedProcessId],
  );

  const selectProcess = useCallback((id: string | null) => {
    setSelectedProcessId(id);
    setSelectedNodeId(null);
    setSimulation(resetSimulation());
    setMode('design');
  }, []);

  const selectNode = useCallback((id: string | null) => {
    setSelectedNodeId(id);
  }, []);

  const commitFlow = useCallback(
    (nodes: DesignerNode[], edges: DesignerEdge[]) => {
      if (!selectedProcessId) return;
      setProcesses((prev) =>
        prev.map((p) =>
          p.id === selectedProcessId
            ? { ...p, nodes, edges, updatedAt: new Date().toISOString() }
            : p,
        ),
      );
    },
    [selectedProcessId],
  );

  const patchNodeData = useCallback(
    (nodeId: string, data: Partial<DesignerNode['data']>) => {
      if (!selectedProcessId) return;
      setProcesses((prev) =>
        prev.map((p) => {
          if (p.id !== selectedProcessId) return p;
          return {
            ...p,
            updatedAt: new Date().toISOString(),
            nodes: p.nodes.map((n) =>
              n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n,
            ),
          };
        }),
      );
      setFlowSyncKey((k) => k + 1);
    },
    [selectedProcessId],
  );

  const createProcess = useCallback((name: string, description?: string) => {
    const id = `pd-${Date.now()}`;
    const ts = new Date().toISOString();
    const firstLaneId = `lane-${id}-1`;
    const startNode: DesignerNode = {
      id: `n-${Date.now()}`,
      type: 'pdStart',
      position: { x: 100, y: 140 },
      data: { label: 'Inicio', kind: 'start', laneId: firstLaneId },
    };
    const next: StoredProcessDefinition = {
      id,
      name: name.trim() || 'Sin nombre',
      description,
      pools: [{ id: `pool-${id}`, name: 'Proceso principal' }],
      lanes: [{ id: firstLaneId, poolId: `pool-${id}`, name: 'General', y: LANE_TOP_OFFSET, height: 170 }],
      nodes: [startNode],
      edges: [],
      updatedAt: ts,
    };
    setProcesses((p) => [...p, next]);
    setSelectedProcessId(id);
    setSelectedNodeId(null);
    setSimulation(resetSimulation());
  }, []);

  const renameProcess = useCallback((id: string, name: string, description?: string) => {
    setProcesses((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, name: name.trim() || p.name, description, updatedAt: new Date().toISOString() } : p,
      ),
    );
  }, []);

  const deleteProcess = useCallback((id: string) => {
    setProcesses((prev) => prev.filter((p) => p.id !== id));
    setSelectedProcessId((cur) => (cur === id ? null : cur));
    setSelectedNodeId(null);
    setSimulation(resetSimulation());
  }, []);

  const startProcessRun = useCallback(() => {
    if (!selected) return { error: 'No hay proceso seleccionado.' };
    const { state, error } = startSimulation(selected.nodes);
    setSimulation(state);
    return error ? { error } : {};
  }, [selected]);

  const advanceProcessRun = useCallback(() => {
    if (!selected) return { error: 'No hay proceso seleccionado.' };
    const { state, error, message } = advanceSimulation(
      selected.nodes,
      selected.edges,
      simulation,
      formDataByNodeId,
    );
    setSimulation(state);
    return { error, message };
  }, [selected, simulation, formDataByNodeId]);

  const resetProcessRun = useCallback(() => {
    setSimulation(resetSimulation());
  }, []);

  const saveNodeFormData = useCallback((nodeId: string, values: Record<string, string | number>) => {
    setFormDataByNodeId((prev) => ({ ...prev, [nodeId]: values }));
  }, []);

  const addLaneToSelectedProcess = useCallback((name?: string) => {
    if (!selectedProcessId) return;
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.id !== selectedProcessId) return p;
        const poolId = p.pools[0]?.id ?? `pool-${p.id}`;
        const last = [...p.lanes].sort((a, b) => a.y - b.y).at(-1);
        const y = last ? last.y + last.height : LANE_TOP_OFFSET;
        const lane: ProcessLane = {
          id: `lane-${Date.now()}`,
          poolId,
          name: name?.trim() || `Lane ${p.lanes.length + 1}`,
          y,
          height: 150,
        };
        return { ...p, lanes: [...p.lanes, lane], updatedAt: new Date().toISOString() };
      }),
    );
    setFlowSyncKey((k) => k + 1);
  }, [selectedProcessId]);

  const renameMainPoolInSelectedProcess = useCallback((name: string) => {
    if (!selectedProcessId) return;
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.id !== selectedProcessId || !p.pools.length) return p;
        return {
          ...p,
          pools: [{ ...p.pools[0], name: name.trim() || p.pools[0].name }, ...p.pools.slice(1)],
          updatedAt: new Date().toISOString(),
        };
      }),
    );
    setFlowSyncKey((k) => k + 1);
  }, [selectedProcessId]);

  const renameLaneInSelectedProcess = useCallback((laneId: string, name: string) => {
    if (!selectedProcessId) return;
    setProcesses((prev) =>
      prev.map((p) =>
        p.id !== selectedProcessId
          ? p
          : {
              ...p,
              lanes: p.lanes.map((l) => (l.id === laneId ? { ...l, name: name.trim() || l.name } : l)),
              updatedAt: new Date().toISOString(),
            },
      ),
    );
    setFlowSyncKey((k) => k + 1);
  }, [selectedProcessId]);

  const reorderLanesInSelectedProcess = useCallback((sourceLaneId: string, targetLaneId: string) => {
    if (!selectedProcessId || sourceLaneId === targetLaneId) return;
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.id !== selectedProcessId) return p;
        const lanes = [...p.lanes].sort((a, b) => a.y - b.y);
        const from = lanes.findIndex((l) => l.id === sourceLaneId);
        const to = lanes.findIndex((l) => l.id === targetLaneId);
        if (from < 0 || to < 0) return p;
        const [moved] = lanes.splice(from, 1);
        lanes.splice(to, 0, moved);
        let y = LANE_TOP_OFFSET;
        const normalized = lanes.map((l) => {
          const next = { ...l, y };
          y += l.height;
          return next;
        });
        const laneMap = new Map(normalized.map((l) => [l.id, l]));
        const nodes = p.nodes.map((n) => {
          const lane = laneMap.get(n.data.laneId ?? '');
          if (!lane) return n;
          return { ...n, position: { ...n.position, y: clampYByLane(n.position.y, lane.y, lane.height) } };
        });
        return { ...p, lanes: normalized, nodes, updatedAt: new Date().toISOString() };
      }),
    );
    setFlowSyncKey((k) => k + 1);
  }, [selectedProcessId, clampYByLane]);

  const resizeLaneInSelectedProcess = useCallback((laneId: string, nextHeight: number) => {
    if (!selectedProcessId) return;
    const safeHeight = Math.max(100, Math.min(380, nextHeight));
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.id !== selectedProcessId) return p;
        const sorted = [...p.lanes].sort((a, b) => a.y - b.y);
        const resized = sorted.map((l) => (l.id === laneId ? { ...l, height: safeHeight } : l));
        let y = LANE_TOP_OFFSET;
        const normalized = resized.map((l) => {
          const next = { ...l, y };
          y += l.height;
          return next;
        });
        const laneMap = new Map(normalized.map((l) => [l.id, l]));
        const nodes = p.nodes.map((n) => {
          const lane = laneMap.get(n.data.laneId ?? '');
          if (!lane) return n;
          return { ...n, position: { ...n.position, y: clampYByLane(n.position.y, lane.y, lane.height) } };
        });
        return { ...p, lanes: normalized, nodes, updatedAt: new Date().toISOString() };
      }),
    );
    setFlowSyncKey((k) => k + 1);
  }, [selectedProcessId, clampYByLane]);

  const deleteLaneInSelectedProcess = useCallback((laneId: string) => {
    if (!selectedProcessId) return { error: 'No hay proceso seleccionado.' };
    let blocked = false;
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.id !== selectedProcessId) return p;
        if (p.lanes.length <= 1) {
          blocked = true;
          return p;
        }
        const sorted = [...p.lanes].sort((a, b) => a.y - b.y);
        const idx = sorted.findIndex((l) => l.id === laneId);
        if (idx < 0) return p;
        const targetLane = sorted[idx - 1] ?? sorted[idx + 1];
        const remaining = sorted.filter((l) => l.id !== laneId);
        let y = LANE_TOP_OFFSET;
        const normalized = remaining.map((l) => {
          const next = { ...l, y };
          y += l.height;
          return next;
        });
        const laneMap = new Map(normalized.map((l) => [l.id, l]));
        const nodes = p.nodes.map((n) => {
          const effectiveLaneId = n.data.laneId === laneId ? targetLane.id : n.data.laneId;
          const lane = laneMap.get(effectiveLaneId ?? '') ?? normalized[0];
          return {
            ...n,
            data: { ...n.data, laneId: lane?.id },
            position: lane
              ? { ...n.position, y: clampYByLane(n.position.y, lane.y, lane.height) }
              : n.position,
          };
        });
        return { ...p, lanes: normalized, nodes, updatedAt: new Date().toISOString() };
      }),
    );
    if (blocked) return { error: 'Debe existir al menos un lane.' };
    setFlowSyncKey((k) => k + 1);
    return {};
  }, [selectedProcessId, clampYByLane]);

  const setAllowCrossPoolConnectionsInSelectedProcess = useCallback((allow: boolean) => {
    if (!selectedProcessId) return;
    setProcesses((prev) =>
      prev.map((p) =>
        p.id !== selectedProcessId
          ? p
          : { ...p, allowCrossPoolConnections: allow, updatedAt: new Date().toISOString() },
      ),
    );
    setFlowSyncKey((k) => k + 1);
  }, [selectedProcessId]);

  const setAllowLoopConnectionsInSelectedProcess = useCallback((allow: boolean) => {
    if (!selectedProcessId) return;
    setProcesses((prev) =>
      prev.map((p) =>
        p.id !== selectedProcessId
          ? p
          : { ...p, allowLoopConnections: allow, updatedAt: new Date().toISOString() },
      ),
    );
    setFlowSyncKey((k) => k + 1);
  }, [selectedProcessId]);

  const value = useMemo<ProcessDesignerContextValue>(
    () => ({
      loadStatus,
      loadError,
      processes,
      selectedProcess: selected,
      selectedProcessId,
      selectedNodeId,
      mode,
      formDataByNodeId,
      selectProcess,
      selectNode,
      setMode,
      createProcess,
      renameProcess,
      deleteProcess,
      commitFlow,
      patchNodeData,
      flowSyncKey,
      simulation,
      startProcessRun,
      advanceProcessRun,
      resetProcessRun,
      saveNodeFormData,
      addLaneToSelectedProcess,
      renameMainPoolInSelectedProcess,
      renameLaneInSelectedProcess,
      reorderLanesInSelectedProcess,
      resizeLaneInSelectedProcess,
      deleteLaneInSelectedProcess,
      setAllowCrossPoolConnectionsInSelectedProcess,
      setAllowLoopConnectionsInSelectedProcess,
    }),
    [
      loadStatus,
      loadError,
      processes,
      selected,
      selectedProcessId,
      selectedNodeId,
      mode,
      formDataByNodeId,
      selectProcess,
      selectNode,
      createProcess,
      renameProcess,
      deleteProcess,
      commitFlow,
      patchNodeData,
      flowSyncKey,
      simulation,
      startProcessRun,
      advanceProcessRun,
      resetProcessRun,
      saveNodeFormData,
      addLaneToSelectedProcess,
      renameMainPoolInSelectedProcess,
      renameLaneInSelectedProcess,
      reorderLanesInSelectedProcess,
      resizeLaneInSelectedProcess,
      deleteLaneInSelectedProcess,
      setAllowCrossPoolConnectionsInSelectedProcess,
      setAllowLoopConnectionsInSelectedProcess,
    ],
  );

  return (
    <ProcessDesignerContext.Provider value={value}>{children}</ProcessDesignerContext.Provider>
  );
}

export function useProcessDesigner() {
  const ctx = useContext(ProcessDesignerContext);
  if (!ctx) throw new Error('useProcessDesigner debe usarse dentro de ProcessDesignerProvider');
  return ctx;
}

/** Utilidad para nuevos nodos desde la barra de herramientas */
export function createDesignerNode(
  kind: ProcessNodeKind,
  position: { x: number; y: number },
  laneId?: string,
): DesignerNode {
  const id = `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const labels: Record<ProcessNodeKind, string> = {
    start: 'Inicio',
    task: 'Nueva tarea',
    approval: 'Aprobación',
    gateway: 'Decisión',
    end: 'Fin',
  };
  const types: Record<ProcessNodeKind, string> = {
    start: 'pdStart',
    task: 'pdTask',
    approval: 'pdApproval',
    gateway: 'pdGateway',
    end: 'pdEnd',
  };
  const base = {
    id,
    type: types[kind],
    position,
    data: { label: labels[kind], kind, laneId },
  } as DesignerNode;

  if (kind === 'task' || kind === 'approval' || kind === 'gateway') {
    return {
      ...base,
      data: {
        ...base.data,
        form: {
          step: kind === 'task' ? 'Ejecución' : kind === 'approval' ? 'Aprobación' : 'Decisión',
          fields:
            kind === 'gateway'
              ? [
                  {
                    id: 'decision',
                    label: 'Decisión',
                    type: 'select' as const,
                    options: [
                      { value: 'si', label: 'Si' },
                      { value: 'no', label: 'No' },
                    ],
                  },
                  { id: 'f1', label: 'Observaciones', type: 'textarea' as const },
                ]
              : [{ id: 'f1', label: 'Observaciones', type: 'textarea' as const }],
        },
        ...(kind === 'task'
          ? {
              taskDocuments: [],
              subActivities: [],
            }
          : {}),
      },
    };
  }
  return base;
}

export function defaultEdge(): Partial<DesignerEdge> {
  return { markerEnd: { type: MarkerType.ArrowClosed } };
}
