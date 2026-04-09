import type { Activity, ProcessDetail } from '../data/mockData';

export type ScopePath = string[];

export function getDetailAtPath(root: ProcessDetail, path: ScopePath): ProcessDetail {
  let current = root;
  for (const id of path) {
    const act = current.activities.find((a) => a.id === id);
    if (!act || act.type !== 'subprocess') return current;
    if (!act.embeddedDetail) return current;
    current = act.embeddedDetail;
  }
  return current;
}

export function updateAtPath(
  root: ProcessDetail,
  path: ScopePath,
  updater: (d: ProcessDetail) => ProcessDetail,
): ProcessDetail {
  if (path.length === 0) return updater(root);
  const [head, ...rest] = path;
  return {
    ...root,
    activities: root.activities.map((a) => {
      if (a.id !== head || a.type !== 'subprocess') return a;
      const embedded = a.embeddedDetail;
      if (!embedded) return a;
      return {
        ...a,
        embeddedDetail: updateAtPath(embedded, rest, updater),
      };
    }),
  };
}

export function mapActivityInDetail(
  detail: ProcessDetail,
  activityId: string,
  fn: (a: Activity) => Activity,
): ProcessDetail {
  return {
    ...detail,
    activities: detail.activities.map((a) => (a.id === activityId ? fn(a) : a)),
  };
}

export function mapActivityAtPath(
  root: ProcessDetail,
  path: ScopePath,
  activityId: string,
  fn: (a: Activity) => Activity,
): ProcessDetail {
  return updateAtPath(root, path, (d) => mapActivityInDetail(d, activityId, fn));
}

export function breadcrumbFromPath(
  root: ProcessDetail,
  path: ScopePath,
): { id: string; name: string }[] {
  const crumbs: { id: string; name: string }[] = [];
  let current = root;
  for (const id of path) {
    const act = current.activities.find((a) => a.id === id);
    if (!act) break;
    crumbs.push({ id, name: act.name });
    if (act.type === 'subprocess' && act.embeddedDetail) {
      current = act.embeddedDetail;
    } else {
      break;
    }
  }
  return crumbs;
}

export function createEmptyEmbeddedDetail(swimlanes: string[]): ProcessDetail {
  const lanes = swimlanes.length > 0 ? [...swimlanes] : ['Carril 1'];
  const lane = lanes[0];
  const ts = Date.now();
  const startId = `ev-${ts}-s`;
  const endId = `ev-${ts}-e`;
  return {
    processId: 'embedded',
    swimlanes: lanes,
    documentIds: [],
    activities: [
      {
        id: startId,
        name: 'Inicio',
        type: 'event',
        eventType: 'start',
        swimlane: lane,
        position: { x: 40, y: 24 },
        documentIds: [],
      },
      {
        id: endId,
        name: 'Fin',
        type: 'event',
        eventType: 'end',
        swimlane: lane,
        position: { x: 420, y: 24 },
        documentIds: [],
      },
    ],
    connections: [{ id: `c-${startId}-${endId}`, from: startId, to: endId }],
  };
}

/** Borde derecho del nodo (coherente con BPMCanvas.getNodeDimensions). */
export function getActivityRightEdge(a: Activity): number {
  const w =
    a.type === 'event' ? 56 : a.type === 'gateway' ? 64 : a.type === 'subprocess' ? 152 : 144;
  return a.position.x + w;
}

export function isEndEventNode(a: Activity): boolean {
  if (a.type !== 'event') return false;
  if (a.eventType === 'end') return true;
  const n = a.name.toLowerCase();
  return /\bfin\b/i.test(n) || /\bend\b/i.test(n);
}

/**
 * Origen recomendado para auto-conectar: nodo no-fin más a la derecha en el mismo carril.
 */
export function findAutoConnectSourceId(activities: Activity[], swimlane: string): string | null {
  const candidates = activities.filter((a) => a.swimlane === swimlane && !isEndEventNode(a));
  if (candidates.length === 0) return null;
  return candidates.reduce((best, a) =>
    getActivityRightEdge(a) > getActivityRightEdge(best) ? a : best,
  ).id;
}

export function appendConnectionIfAbsent(
  connections: ProcessDetail['connections'],
  from: string,
  to: string,
): ProcessDetail['connections'] {
  if (from === to) return connections;
  const dup = connections.some((c) => c.from === from && c.to === to);
  if (dup) return connections;
  return [
    ...connections,
    { id: `auto-${from}-${to}-${Date.now()}`, from, to },
  ];
}
