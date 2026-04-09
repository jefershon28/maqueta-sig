import type { DesignerEdge, DesignerNode, SimulationNodeStatus, SimulationState } from './types';

function emptySim(): SimulationState {
  return { runStatus: 'idle', currentStepId: null, nodeStatuses: {} };
}

export function findStartNodeId(nodes: DesignerNode[]): string | null {
  const start = nodes.find((n) => n.data.kind === 'start');
  return start?.id ?? null;
}

function sortEdgesOut(edges: DesignerEdge[], fromId: string): DesignerEdge[] {
  return edges.filter((e) => e.source === fromId).sort((a, b) => a.id.localeCompare(b.id));
}

export function startSimulation(nodes: DesignerNode[]): {
  state: SimulationState;
  error?: string;
} {
  if (nodes.length === 0) {
    return { state: emptySim(), error: 'El diagrama no tiene nodos.' };
  }
  const startId = findStartNodeId(nodes);
  if (!startId) {
    return { state: emptySim(), error: 'Añade un nodo de tipo Inicio para simular.' };
  }
  const nodeStatuses: Record<string, SimulationNodeStatus> = {};
  for (const n of nodes) {
    nodeStatuses[n.id] = n.id === startId ? 'en_progreso' : 'pendiente';
  }
  return {
    state: {
      runStatus: 'running',
      currentStepId: startId,
      nodeStatuses,
    },
  };
}

export function advanceSimulation(
  nodes: DesignerNode[],
  edges: DesignerEdge[],
  sim: SimulationState,
  formDataByNodeId: Record<string, Record<string, string | number>> = {},
): { state: SimulationState; error?: string; message?: string } {
  if (sim.runStatus !== 'running' || !sim.currentStepId) {
    return { state: sim, error: 'Inicia el proceso antes de avanzar.' };
  }

  const currentId = sim.currentStepId;
  const currentNode = nodes.find((n) => n.id === currentId);
  const nextStatuses = { ...sim.nodeStatuses };
  nextStatuses[currentId] = 'completado';

  if (currentNode?.data.kind === 'end') {
    return {
      state: {
        runStatus: 'completed',
        currentStepId: null,
        nodeStatuses: nextStatuses,
      },
      message: 'Proceso finalizado.',
    };
  }

  const outs = sortEdgesOut(edges, currentId);
  if (outs.length === 0) {
    return {
      state: {
        runStatus: 'completed',
        currentStepId: null,
        nodeStatuses: nextStatuses,
      },
      message: 'No hay más conexiones — simulación detenida.',
    };
  }

  let chosen = outs[0];
  if (currentNode?.data.kind === 'gateway' && outs.length > 1) {
    const rawDecision = String(formDataByNodeId[currentId]?.decision ?? '')
      .trim()
      .toLowerCase();
    const wantsYes =
      rawDecision === 'si' ||
      rawDecision === 'sí' ||
      rawDecision === 'yes' ||
      rawDecision === 'true' ||
      rawDecision === '1';
    const wantsNo =
      rawDecision === 'no' || rawDecision === 'false' || rawDecision === '0';
    const yesEdge = outs.find(
      (e) =>
        String(e.label ?? '')
          .toLowerCase()
          .trim() === 'si' ||
        String(e.label ?? '')
          .toLowerCase()
          .trim() === 'sí',
    );
    const noEdge = outs.find(
      (e) =>
        String(e.label ?? '')
          .toLowerCase()
          .trim() === 'no',
    );
    if (wantsYes && yesEdge) chosen = yesEdge;
    else if (wantsNo && noEdge) chosen = noEdge;
  }

  const nextId = chosen.target;
  const nextNode = nodes.find((n) => n.id === nextId);
  if (!nextNode) {
    return { state: emptySim(), error: 'Nodo destino inválido.' };
  }

  for (const n of nodes) {
    if (n.id !== nextId && nextStatuses[n.id] === 'en_progreso') {
      nextStatuses[n.id] = 'pendiente';
    }
  }
  nextStatuses[nextId] = 'en_progreso';

  if (nextNode.data.kind === 'end') {
    nextStatuses[nextId] = 'completado';
    return {
      state: {
        runStatus: 'completed',
        currentStepId: null,
        nodeStatuses: nextStatuses,
      },
      message: 'Proceso finalizado en nodo Fin.',
    };
  }

  return {
    state: {
      runStatus: 'running',
      currentStepId: nextId,
      nodeStatuses: nextStatuses,
    },
  };
}

export function resetSimulation(): SimulationState {
  return emptySim();
}

/** Orden lineal del flujo (primera salida en cada nodo), útil para el stepper. */
export function buildLinearPath(nodes: DesignerNode[], edges: DesignerEdge[]): DesignerNode[] {
  const startId = findStartNodeId(nodes);
  if (!startId) return [];
  const path: DesignerNode[] = [];
  let cur: string | null = startId;
  const seen = new Set<string>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const n = nodes.find((x) => x.id === cur);
    if (n) path.push(n);
    const outs = sortEdgesOut(edges, cur);
    if (!outs.length) break;
    cur = outs[0].target;
  }
  return path;
}
