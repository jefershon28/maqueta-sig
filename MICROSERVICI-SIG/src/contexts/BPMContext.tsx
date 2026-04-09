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
import { ProcessDetail, Activity, SubActivity, processDetails } from '../data/mockData';
import {
  appendConnectionIfAbsent,
  breadcrumbFromPath,
  createEmptyEmbeddedDetail,
  findAutoConnectSourceId,
  getDetailAtPath,
  mapActivityAtPath,
  updateAtPath,
  type ScopePath,
} from '../lib/bpmTreeUtils';

const STORAGE_PREFIX = 'sig-bpm-detail-';

function normalizeProcessDetail(d: ProcessDetail): ProcessDetail {
  return {
    ...d,
    documentIds: d.documentIds ?? [],
    activities: d.activities.map((a) => ({
      ...a,
      documentIds: a.documentIds ?? [],
      embeddedDetail: a.embeddedDetail ? normalizeProcessDetail(a.embeddedDetail) : undefined,
    })),
  };
}

function cloneSeed(processId: string): ProcessDetail {
  const seed = processDetails[processId] || processDetails['default'];
  return normalizeProcessDetail(JSON.parse(JSON.stringify(seed)) as ProcessDetail);
}

interface BPMContextType {
  rootProcessId: string | null;
  scopePath: ScopePath;
  processDetail: ProcessDetail | null;
  breadcrumb: { id: string; name: string }[];
  loadProcessDetail: (processId: string) => void;
  pushScope: (subprocessActivityId: string) => void;
  popScope: () => void;
  canPopScope: boolean;
  linkDocument: (activityId: string, documentId: string) => void;
  unlinkDocument: (activityId: string, documentId: string) => void;
  linkProcessLevelDocument: (documentId: string) => void;
  unlinkProcessLevelDocument: (documentId: string) => void;
  addSubActivity: (activityId: string, subActivity: SubActivity) => void;
  updateSubActivity: (activityId: string, subActivityId: string, updates: Partial<SubActivity>) => void;
  deleteSubActivity: (activityId: string, subActivityId: string) => void;
  addActivityToCurrent: (input: {
    name: string;
    swimlane: string;
    type: 'task' | 'event' | 'gateway';
    gatewayType?: Activity['gatewayType'];
  }) => void;
  addSubprocessToCurrent: (name: string, swimlane: string) => void;
  setSubprocessReusableRef: (activityId: string, reusableRef: string | null) => void;
  /** Quita el nodo del diagrama del nivel actual y todas sus conexiones. */
  removeActivityFromCurrent: (activityId: string) => void;
  /** Flecha manual entre dos nodos del nivel actual (sin duplicar par from→to). */
  addConnectionBetween: (fromId: string, toId: string) => void;
  /** Elimina una flecha del nivel actual por su id. */
  removeConnectionFromCurrent: (connectionId: string) => void;
}

const BPMContext = createContext<BPMContextType | undefined>(undefined);

export function BPMProvider({ children }: { children: ReactNode }) {
  const [rootDetail, setRootDetail] = useState<ProcessDetail | null>(null);
  const [rootProcessId, setRootProcessId] = useState<string | null>(null);
  const [scopePath, setScopePath] = useState<ScopePath>([]);
  const scopePathRef = useRef<ScopePath>(scopePath);
  scopePathRef.current = scopePath;

  const processDetail = useMemo(() => {
    if (!rootDetail) return null;
    return getDetailAtPath(rootDetail, scopePath);
  }, [rootDetail, scopePath]);

  const breadcrumb = useMemo(() => {
    if (!rootDetail) return [];
    return breadcrumbFromPath(rootDetail, scopePath);
  }, [rootDetail, scopePath]);

  const canPopScope = scopePath.length > 0;

  const loadProcessDetail = useCallback((processId: string) => {
    setRootProcessId(processId);
    setScopePath([]);
    const key = STORAGE_PREFIX + processId;
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as ProcessDetail;
        setRootDetail(normalizeProcessDetail(parsed));
        return;
      } catch {
        /* use seed */
      }
    }
    setRootDetail(cloneSeed(processId));
  }, []);

  useEffect(() => {
    if (!rootDetail || !rootProcessId) return;
    try {
      localStorage.setItem(STORAGE_PREFIX + rootProcessId, JSON.stringify(rootDetail));
    } catch {
      /* ignore quota */
    }
  }, [rootDetail, rootProcessId]);

  const pushScope = useCallback((activityId: string) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      const current = getDetailAtPath(prev, path);
      const target = current.activities.find((a) => a.id === activityId);
      if (!target || target.type !== 'subprocess' || target.reusableRef) return prev;
      if (!target.embeddedDetail) {
        return mapActivityAtPath(prev, path, activityId, (a) => ({
          ...a,
          embeddedDetail: createEmptyEmbeddedDetail(current.swimlanes),
        }));
      }
      return prev;
    });
    setScopePath((p) => [...p, activityId]);
  }, []);

  const popScope = useCallback(() => {
    setScopePath((p) => (p.length > 0 ? p.slice(0, -1) : p));
  }, []);

  const linkDocument = useCallback((activityId: string, documentId: string) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return mapActivityAtPath(prev, path, activityId, (act) =>
        act.documentIds.includes(documentId)
          ? act
          : { ...act, documentIds: [...act.documentIds, documentId] },
      );
    });
  }, []);

  const unlinkDocument = useCallback((activityId: string, documentId: string) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return mapActivityAtPath(prev, path, activityId, (act) => ({
        ...act,
        documentIds: act.documentIds.filter((id) => id !== documentId),
      }));
    });
  }, []);

  const linkProcessLevelDocument = useCallback((documentId: string) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return updateAtPath(prev, path, (d) => {
        const ids = d.documentIds ?? [];
        if (ids.includes(documentId)) return d;
        return { ...d, documentIds: [...ids, documentId] };
      });
    });
  }, []);

  const unlinkProcessLevelDocument = useCallback((documentId: string) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return updateAtPath(prev, path, (d) => ({
        ...d,
        documentIds: (d.documentIds ?? []).filter((id) => id !== documentId),
      }));
    });
  }, []);

  const addSubActivity = useCallback((activityId: string, subActivity: SubActivity) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return mapActivityAtPath(prev, path, activityId, (act) => ({
        ...act,
        subActivities: [...(act.subActivities || []), subActivity],
      }));
    });
  }, []);

  const updateSubActivity = useCallback(
    (activityId: string, subActivityId: string, updates: Partial<SubActivity>) => {
      setRootDetail((prev) => {
        if (!prev) return prev;
        const path = scopePathRef.current;
        return mapActivityAtPath(prev, path, activityId, (act) => ({
          ...act,
          subActivities: (act.subActivities || []).map((sub) =>
            sub.id === subActivityId ? { ...sub, ...updates } : sub,
          ),
        }));
      });
    },
    [],
  );

  const deleteSubActivity = useCallback((activityId: string, subActivityId: string) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return mapActivityAtPath(prev, path, activityId, (act) => ({
        ...act,
        subActivities: (act.subActivities || []).filter((sub) => sub.id !== subActivityId),
      }));
    });
  }, []);

  const addActivityToCurrent = useCallback(
    (input: {
      name: string;
      swimlane: string;
      type: 'task' | 'event' | 'gateway';
      gatewayType?: Activity['gatewayType'];
    }) => {
      const id = `n-${Date.now()}`;
      setRootDetail((prev) => {
        if (!prev) return prev;
        const path = scopePathRef.current;
        const current = getDetailAtPath(prev, path);
        const maxX = current.activities.reduce((m, a) => Math.max(m, a.position.x + 140), 0);
        const n = input.name.toLowerCase();
        const isEnd = input.type === 'event' && (/\bfin\b/i.test(n) || /\bend\b/i.test(n));
        const isNewStartEvent =
          input.type === 'event' &&
          !isEnd &&
          (n.includes('inicio') || n.includes('start'));
        const activity: Activity = {
          id,
          name: input.name,
          type: input.type,
          swimlane: input.swimlane,
          position: { x: Math.max(40, maxX), y: 16 },
          documentIds: [],
          gatewayType: input.type === 'gateway' ? input.gatewayType ?? 'exclusive' : undefined,
          eventType:
            input.type === 'event' ? (isEnd ? 'end' : 'start') : undefined,
        };
        return updateAtPath(prev, path, (d) => {
          const fromId =
            !isNewStartEvent ? findAutoConnectSourceId(d.activities, input.swimlane) : null;
          const connections =
            fromId != null
              ? appendConnectionIfAbsent(d.connections, fromId, id)
              : d.connections;
          return {
            ...d,
            activities: [...d.activities, activity],
            connections,
          };
        });
      });
    },
    [],
  );

  const addSubprocessToCurrent = useCallback((name: string, swimlane: string) => {
    const id = `sp-${Date.now()}`;
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      const current = getDetailAtPath(prev, path);
      const maxX = current.activities.reduce((m, a) => Math.max(m, a.position.x + 160), 0);
      const subprocess: Activity = {
        id,
        name,
        type: 'subprocess',
        swimlane,
        position: { x: Math.max(40, maxX), y: 14 },
        documentIds: [],
        embeddedDetail: createEmptyEmbeddedDetail(current.swimlanes),
      };
      return updateAtPath(prev, path, (d) => {
        const fromId = findAutoConnectSourceId(d.activities, swimlane);
        const connections =
          fromId != null
            ? appendConnectionIfAbsent(d.connections, fromId, id)
            : d.connections;
        return {
          ...d,
          activities: [...d.activities, subprocess],
          connections,
        };
      });
    });
  }, []);

  const addConnectionBetween = useCallback((fromId: string, toId: string) => {
    if (fromId === toId) return;
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return updateAtPath(prev, path, (d) => {
        const hasFrom = d.activities.some((a) => a.id === fromId);
        const hasTo = d.activities.some((a) => a.id === toId);
        if (!hasFrom || !hasTo) return d;
        return {
          ...d,
          connections: appendConnectionIfAbsent(d.connections, fromId, toId),
        };
      });
    });
  }, []);

  const removeActivityFromCurrent = useCallback((activityId: string) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return updateAtPath(prev, path, (d) => ({
        ...d,
        activities: d.activities.filter((a) => a.id !== activityId),
        connections: d.connections.filter((c) => c.from !== activityId && c.to !== activityId),
      }));
    });
  }, []);

  const removeConnectionFromCurrent = useCallback((connectionId: string) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      return updateAtPath(prev, path, (d) => ({
        ...d,
        connections: d.connections.filter((c) => c.id !== connectionId),
      }));
    });
  }, []);

  const setSubprocessReusableRef = useCallback((activityId: string, reusableRef: string | null) => {
    setRootDetail((prev) => {
      if (!prev) return prev;
      const path = scopePathRef.current;
      const current = getDetailAtPath(prev, path);
      return mapActivityAtPath(prev, path, activityId, (a) => {
        if (a.type !== 'subprocess') return a;
        if (reusableRef) {
          return {
            ...a,
            reusableRef,
            embeddedDetail: undefined,
          };
        }
        return {
          ...a,
          reusableRef: undefined,
          embeddedDetail: a.embeddedDetail ?? createEmptyEmbeddedDetail(current.swimlanes),
        };
      });
    });
  }, []);

  return (
    <BPMContext.Provider
      value={{
        rootProcessId,
        scopePath,
        processDetail,
        breadcrumb,
        loadProcessDetail,
        pushScope,
        popScope,
        canPopScope,
        linkDocument,
        unlinkDocument,
        linkProcessLevelDocument,
        unlinkProcessLevelDocument,
        addSubActivity,
        updateSubActivity,
        deleteSubActivity,
        addActivityToCurrent,
        addSubprocessToCurrent,
        setSubprocessReusableRef,
        removeActivityFromCurrent,
        addConnectionBetween,
        removeConnectionFromCurrent,
      }}
    >
      {children}
    </BPMContext.Provider>
  );
}

export function useBPM() {
  const context = useContext(BPMContext);
  if (!context) {
    throw new Error('useBPM must be used within BPMProvider');
  }
  return context;
}
