import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type NodeChange,
  type EdgeChange,
  type Node,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useProcessDesigner, createDesignerNode, defaultEdge } from '../ProcessDesignerContext';
import { processDesignerNodeTypes } from './ProcessDesignerNodes';
import type {
  DesignerEdge,
  DesignerNode,
  ProcessDesignerNodeData,
  ProcessNodeKind,
} from '../types';
import { Button } from '../../../../app/components/ui/button';
import { Input } from '../../../../app/components/ui/input';
import { Separator } from '../../../../app/components/ui/separator';
import { Switch } from '../../../../app/components/ui/switch';
import {
  CircleDot,
  Diamond,
  Flag,
  GitPullRequest,
  GripVertical,
  Minus,
  Plus,
  Rows3,
  Square,
  Trash2,
} from 'lucide-react';
import { cn } from '../../../../app/components/ui/utils';
import { toast } from 'sonner';

function stripSimulationForPersist(n: DesignerNode): DesignerNode {
  const { simulationStatus: _s, ...data } = n.data;
  return { ...n, data: data as ProcessDesignerNodeData };
}

function shouldPersistNodeChanges(changes: NodeChange<DesignerNode>[]) {
  return changes.some((c) =>
    c.type === 'position' || c.type === 'remove' || c.type === 'add',
  );
}

function shouldPersistEdgeChanges(changes: EdgeChange<DesignerEdge>[]) {
  return changes.some((c) => c.type === 'remove' || c.type === 'add' || c.type === 'replace');
}

function createsCycle(edges: DesignerEdge[], source: string, target: string) {
  if (source === target) return true;
  const adjacency = new Map<string, string[]>();
  for (const e of edges) {
    const list = adjacency.get(e.source) ?? [];
    list.push(e.target);
    adjacency.set(e.source, list);
  }
  const stack = [target];
  const seen = new Set<string>();
  while (stack.length) {
    const cur = stack.pop()!;
    if (cur === source) return true;
    if (seen.has(cur)) continue;
    seen.add(cur);
    for (const nxt of adjacency.get(cur) ?? []) stack.push(nxt);
  }
  return false;
}

export function ProcessFlowEditor() {
  const {
    processes,
    selectedProcessId,
    selectedNodeId,
    selectNode,
    commitFlow,
    mode,
    simulation,
    flowSyncKey,
    addLaneToSelectedProcess,
    renameMainPoolInSelectedProcess,
    renameLaneInSelectedProcess,
    reorderLanesInSelectedProcess,
    resizeLaneInSelectedProcess,
    deleteLaneInSelectedProcess,
    setAllowCrossPoolConnectionsInSelectedProcess,
    setAllowLoopConnectionsInSelectedProcess,
  } = useProcessDesigner();

  const selectedProcess = processes.find((p) => p.id === selectedProcessId) ?? null;

  const [nodes, setNodes] = useState<DesignerNode[]>([]);
  const [edges, setEdges] = useState<DesignerEdge[]>([]);
  const [pendingCreateKind, setPendingCreateKind] = useState<ProcessNodeKind | null>(null);
  const lanes = selectedProcess?.lanes ?? [];
  const { screenToFlowPosition, getZoom } = useReactFlow<DesignerNode, DesignerEdge>();
  const [poolName, setPoolName] = useState('');
  const [laneNames, setLaneNames] = useState<Record<string, string>>({});
  const [resizingLaneId, setResizingLaneId] = useState<string | null>(null);
  const [canvasDraggingLaneId, setCanvasDraggingLaneId] = useState<string | null>(null);
  const [canvasDropLaneId, setCanvasDropLaneId] = useState<string | null>(null);
  /** Refs para que mouseup lea el lane bajo el cursor (el state del closure quedaba obsoleto). */
  const laneDragRef = useRef<{ sourceId: string | null; dropId: string | null }>({
    sourceId: null,
    dropId: null,
  });
  const getLaneFlowBounds = useCallback(
    (lane: { y: number; height: number }, nodeWidthPx = 0) => {
      const pane = document.querySelector('.react-flow__pane') as HTMLElement | null;
      if (!pane) return null;
      const rect = pane.getBoundingClientRect();
      const zoom = Math.max(getZoom(), 0.0001);
      const nodeWidthFlow = nodeWidthPx / zoom;
      const left = screenToFlowPosition({ x: rect.left + 16, y: rect.top + lane.y + 8 }).x;
      const rightEdge = screenToFlowPosition({
        x: rect.right - 16,
        y: rect.top + lane.y + 8,
      }).x;
      const top = screenToFlowPosition({ x: rect.left + 12, y: rect.top + lane.y + 16 }).y;
      const bottom = screenToFlowPosition({
        x: rect.left + 12,
        y: rect.top + lane.y + lane.height - 50,
      }).y;
      return {
        left: Math.min(left, rightEdge - nodeWidthFlow),
        right: Math.max(left, rightEdge - nodeWidthFlow),
        top: Math.min(top, bottom),
        bottom: Math.max(top, bottom),
      };
    },
    [getZoom, screenToFlowPosition],
  );

  useEffect(() => {
    setPoolName(selectedProcess?.pools[0]?.name ?? '');
    setLaneNames(
      Object.fromEntries((selectedProcess?.lanes ?? []).map((lane) => [lane.id, lane.name])),
    );
  }, [selectedProcess]);

  const clampNodeToLane = useCallback(
    (node: DesignerNode) => {
      const nodeWidth = node.width ?? node.measured?.width ?? 180;
      const lane =
        lanes.find((l) => l.id === node.data.laneId) ??
        lanes.find((l) => {
          const bounds = getLaneFlowBounds(l, nodeWidth);
          return bounds
            ? node.position.y >= bounds.top && node.position.y <= bounds.bottom
            : node.position.y >= l.y && node.position.y <= l.y + l.height;
        }) ??
        lanes[0];
      if (!lane) return node;
      const bounds = getLaneFlowBounds(lane, nodeWidth);
      const laneLeft = bounds?.left ?? 32;
      const laneRight = bounds?.right ?? laneLeft + 1000;
      const laneTop = bounds?.top ?? lane.y + 16;
      const laneBottom = bounds?.bottom ?? lane.y + lane.height - 50;
      const x = Math.max(laneLeft, Math.min(node.position.x, laneRight));
      const y = Math.max(laneTop, Math.min(node.position.y, laneBottom));
      return { ...node, data: { ...node.data, laneId: lane.id }, position: { x, y } };
    },
    [getLaneFlowBounds, lanes],
  );

  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  useEffect(() => {
    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, [nodes, edges]);

  useEffect(() => {
    if (!selectedProcess) {
      setNodes([]);
      setEdges([]);
      return;
    }
    if (commitTimer.current) {
      clearTimeout(commitTimer.current);
      commitTimer.current = null;
    }
    nodesRef.current = selectedProcess.nodes;
    edgesRef.current = selectedProcess.edges;
    setNodes(selectedProcess.nodes);
    setEdges(selectedProcess.edges);
  }, [selectedProcess, flowSyncKey]);

  useEffect(() => {
    setNodes((prev) =>
      prev.map((n) => {
        const clean = stripSimulationForPersist(n);
        return {
          ...n,
          data: {
            ...clean.data,
            simulationStatus:
              mode === 'simulate' ? simulation.nodeStatuses[n.id] : undefined,
          },
        };
      }),
    );
  }, [mode, simulation]);

  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const schedulePersist = useCallback(() => {
    if (commitTimer.current) clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => {
      commitFlow(
        nodesRef.current.map(stripSimulationForPersist),
        edgesRef.current,
      );
    }, 220);
  }, [commitFlow]);

  const onNodesChange = useCallback(
    (changes: NodeChange<DesignerNode>[]) => {
      // React Flow puede emitir "replace" con data interna y pisar label.
      // Ignoramos ese tipo para mantener como fuente de verdad el contexto.
      const safeChanges = changes.filter((c) => c.type !== 'replace');
      setNodes((nds) => {
        const next = applyNodeChanges(safeChanges, nds);
        nodesRef.current = next;
        if (shouldPersistNodeChanges(safeChanges)) {
          schedulePersist();
        }
        return next;
      });
    },
    [schedulePersist],
  );

  const onNodeDragStop = useCallback(
    (_: MouseEvent, node: Node) => {
      const target = node as DesignerNode;
      setNodes((nds) => {
        const next = nds.map((n) => (n.id === target.id ? clampNodeToLane({ ...n, position: target.position }) : n));
        nodesRef.current = next;
        schedulePersist();
        return next;
      });
    },
    [clampNodeToLane, schedulePersist],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange<DesignerEdge>[]) => {
      setEdges((eds) => {
        const next = applyEdgeChanges(changes, eds);
        edgesRef.current = next;
        if (shouldPersistEdgeChanges(changes)) {
          schedulePersist();
        }
        return next;
      });
    },
    [schedulePersist],
  );

  const onConnect = useCallback(
    (params: Connection) => {
      const sourceNode = nodesRef.current.find((n) => n.id === params.source);
      const targetNode = nodesRef.current.find((n) => n.id === params.target);
      const sourceLane = lanes.find((l) => l.id === sourceNode?.data.laneId);
      const targetLane = lanes.find((l) => l.id === targetNode?.data.laneId);
      if (
        sourceLane &&
        targetLane &&
        sourceLane.poolId !== targetLane.poolId &&
        !selectedProcess?.allowCrossPoolConnections
      ) {
        toast.error('Conexión bloqueada: los nodos pertenecen a pools distintos.');
        return;
      }
      if (
        sourceNode &&
        targetNode &&
        !selectedProcess?.allowLoopConnections &&
        createsCycle(edgesRef.current, sourceNode.id, targetNode.id)
      ) {
        toast.error('Loop bloqueado: activa "Permitir loops" para usar ciclos.');
        return;
      }
      const sourceHandle = params.sourceHandle ?? undefined;
      const edgeLabel =
        sourceNode?.data.kind === 'gateway'
          ? sourceHandle === 'yes'
            ? 'Si'
            : sourceHandle === 'no'
              ? 'No'
              : undefined
          : undefined;
      setEdges((eds) => {
        const next = addEdge({ ...params, ...defaultEdge(), label: edgeLabel }, eds);
        edgesRef.current = next;
        schedulePersist();
        return next;
      });
    },
    [schedulePersist, lanes, selectedProcess?.allowCrossPoolConnections],
  );

  const addKind = useCallback(
    (kind: ProcessNodeKind) => {
      setPendingCreateKind(kind);
      toast.message('Haz clic dentro de un lane para crear el nodo.');
    },
    [],
  );

  const deleteSelected = useCallback(() => {
    if (!selectedNodeId) return;
    const nextNodes = nodesRef.current.filter((n) => n.id !== selectedNodeId);
    const nextEdges = edgesRef.current.filter(
      (e) => e.source !== selectedNodeId && e.target !== selectedNodeId,
    );
    nodesRef.current = nextNodes;
    edgesRef.current = nextEdges;
    setNodes(nextNodes);
    setEdges(nextEdges);
    schedulePersist();
    selectNode(null);
  }, [selectedNodeId, schedulePersist, selectNode]);

  const designMode = mode === 'design';

  useEffect(() => {
    if (!resizingLaneId) return;
    const onMove = (ev: globalThis.MouseEvent) => {
      const pane = document.querySelector('.react-flow__pane') as HTMLElement | null;
      if (!pane || !selectedProcess) return;
      const rect = pane.getBoundingClientRect();
      const localY = ev.clientY - rect.top;
      const lane = selectedProcess.lanes.find((l) => l.id === resizingLaneId);
      if (!lane) return;
      const nextHeight = localY - lane.y;
      resizeLaneInSelectedProcess(resizingLaneId, nextHeight);
    };
    const onUp = () => setResizingLaneId(null);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp, { once: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [resizingLaneId, resizeLaneInSelectedProcess, selectedProcess]);

  useEffect(() => {
    if (!canvasDraggingLaneId) return;
    const onMove = (ev: globalThis.MouseEvent) => {
      const pane = document.querySelector('.react-flow__pane') as HTMLElement | null;
      if (!pane || !selectedProcess) return;
      const rect = pane.getBoundingClientRect();
      const localY = ev.clientY - rect.top;
      const over = selectedProcess.lanes.find((l) => localY >= l.y && localY <= l.y + l.height);
      const id = over?.id ?? null;
      laneDragRef.current.dropId = id;
      setCanvasDropLaneId(id);
    };
    const onUp = () => {
      const { sourceId, dropId } = laneDragRef.current;
      if (sourceId && dropId && sourceId !== dropId) {
        reorderLanesInSelectedProcess(sourceId, dropId);
      }
      laneDragRef.current = { sourceId: null, dropId: null };
      setCanvasDraggingLaneId(null);
      setCanvasDropLaneId(null);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp, { once: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [canvasDraggingLaneId, reorderLanesInSelectedProcess, selectedProcess]);

  if (!selectedProcessId || !selectedProcess) {
    return null;
  }

  return (
    <div className="flex h-full min-h-[420px] w-full flex-col gap-2">
      {designMode ? (
        <div className="rounded-xl border border-border bg-card/95 p-2 shadow-sm">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <div className="flex flex-wrap items-center gap-0.5">
              <span className="mr-0.5 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Nodos
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 gap-0.5 px-1.5 text-[10px] sm:text-[11px]"
                onClick={() => addKind('start')}
              >
                <CircleDot className="size-3.5 shrink-0 text-emerald-600" />
                <span>Inicio</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant={pendingCreateKind === 'task' ? 'secondary' : 'outline'}
                className="h-7 gap-0.5 px-1.5 text-[10px] sm:text-[11px]"
                onClick={() => addKind('task')}
              >
                <Square className="size-3.5 shrink-0" />
                <span>Tarea</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant={pendingCreateKind === 'approval' ? 'secondary' : 'outline'}
                className="h-7 gap-0.5 px-1.5 text-[10px] sm:text-[11px]"
                onClick={() => addKind('approval')}
              >
                <GitPullRequest className="size-3.5 shrink-0 text-amber-600" />
                <span className="max-sm:hidden">Aprobación</span>
                <span className="sm:hidden">Aprob.</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant={pendingCreateKind === 'gateway' ? 'secondary' : 'outline'}
                className="h-7 gap-0.5 px-1.5 text-[10px] sm:text-[11px]"
                onClick={() => addKind('gateway')}
              >
                <Diamond className="size-3.5 shrink-0 text-violet-600" />
                <span className="max-sm:hidden">Gateway</span>
                <span className="sm:hidden">GW</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant={pendingCreateKind === 'end' ? 'secondary' : 'outline'}
                className="h-7 gap-0.5 px-1.5 text-[10px] sm:text-[11px]"
                onClick={() => addKind('end')}
              >
                <Flag className="size-3.5 shrink-0 text-red-500" />
                <span>Fin</span>
              </Button>
              {pendingCreateKind ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 px-1.5 text-[10px] sm:text-[11px]"
                  onClick={() => setPendingCreateKind(null)}
                >
                  Cancelar
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-7 gap-0.5 px-1.5 text-[10px] sm:text-[11px]"
                onClick={() => addLaneToSelectedProcess()}
              >
                <Rows3 className="size-3.5 shrink-0" />
                <span>Lane</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                className={cn('h-7 gap-0.5 px-1.5 text-[10px] sm:text-[11px]', !selectedNodeId && 'pointer-events-none opacity-40')}
                disabled={!selectedNodeId}
                onClick={deleteSelected}
              >
                <Trash2 className="size-3.5 shrink-0" />
                <span className="max-sm:hidden">Eliminar</span>
              </Button>
            </div>

            <Separator orientation="vertical" className="hidden h-7 sm:block" />

            <div className="flex min-w-0 flex-1 flex-wrap items-end gap-x-3 gap-y-1">
              <div className="flex min-w-[120px] max-w-[200px] flex-1 flex-col gap-0.5">
                <label className="text-[9px] font-semibold uppercase leading-none text-muted-foreground">
                  Pool
                </label>
                <Input
                  value={poolName}
                  onChange={(e) => setPoolName(e.target.value)}
                  onBlur={() => renameMainPoolInSelectedProcess(poolName)}
                  className="h-7 min-w-0 text-[11px]"
                  placeholder="Nombre del pool"
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <label
                  className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border/80 bg-background px-1.5 py-0.5"
                  title="Permitir conexiones entre pools"
                >
                  <Switch
                    checked={selectedProcess?.allowCrossPoolConnections ?? false}
                    onCheckedChange={(v) => setAllowCrossPoolConnectionsInSelectedProcess(Boolean(v))}
                    className="scale-90"
                  />
                  <span className="text-[10px] leading-tight text-foreground">
                    <span className="hidden md:inline">Entre pools</span>
                    <span className="md:hidden">Pools</span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border/80 bg-background px-1.5 py-0.5">
                  <Switch
                    checked={selectedProcess?.allowLoopConnections ?? true}
                    onCheckedChange={(v) => setAllowLoopConnectionsInSelectedProcess(Boolean(v))}
                    className="scale-90"
                  />
                  <span className="text-[10px] leading-tight">Loops</span>
                </label>
              </div>
            </div>
          </div>

        </div>
      ) : null}

      <div className="min-h-0 flex-1 rounded-xl border border-border bg-background">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onMoveEnd={() => {
          if (!designMode) return;
          setNodes((nds) => {
            const next = nds.map(clampNodeToLane);
            nodesRef.current = next;
            schedulePersist();
            return next;
          });
        }}
        onConnect={designMode ? onConnect : undefined}
        onNodeClick={(_, n) => selectNode(n.id)}
        onNodeDragStop={onNodeDragStop}
        onPaneClick={(e) => {
          if (!designMode || !pendingCreateKind) {
            selectNode(null);
            return;
          }
          const paneRect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
          const localY = e.clientY - paneRect.top;
          const lane = lanes.find((l) => localY >= l.y && localY <= l.y + l.height);
          if (!lane) {
            toast.info('Clic fuera de lane: elige un carril para crear el nodo.');
            return;
          }
          const defaultNodeWidth = 180;
          const flowBounds = getLaneFlowBounds(lane, defaultNodeWidth);
          const flowLeft = flowBounds?.left ?? screenToFlowPosition({
            x: paneRect.left + 16,
            y: e.clientY,
          }).x;
          const flowRight = flowBounds?.right ?? screenToFlowPosition({
            x: paneRect.right - 16,
            y: e.clientY,
          }).x;
          const flowTop = flowBounds?.top ?? screenToFlowPosition({
            x: e.clientX,
            y: paneRect.top + lane.y + 16,
          }).y;
          const flowBottom = flowBounds?.bottom ?? screenToFlowPosition({
            x: e.clientX,
            y: paneRect.top + lane.y + lane.height - 50,
          }).y;
          const p = screenToFlowPosition({ x: e.clientX, y: e.clientY });
          const node = createDesignerNode(
            pendingCreateKind,
            {
              x: Math.max(flowLeft, Math.min(p.x - 40, flowRight)),
              y: Math.max(flowTop, Math.min(p.y, flowBottom)),
            },
            lane.id,
          );
          setNodes((nds) => {
            const next = [...nds, node];
            nodesRef.current = next;
            schedulePersist();
            return next;
          });
          selectNode(node.id);
          setPendingCreateKind(null);
        }}
        nodeTypes={processDesignerNodeTypes}
        nodesDraggable={designMode}
        nodesConnectable={designMode}
        elementsSelectable={true}
        deleteKeyCode={designMode ? 'Delete' : null}
        fitView
        className="rounded-xl"
        proOptions={{ hideAttribution: true }}
      >
        {selectedProcess?.pools.length ? (
          <>
            <Panel
              position="bottom-left"
              className="pointer-events-none m-0 h-full w-full !bg-transparent p-0"
            >
              <div className="relative h-full w-full">
                {selectedProcess.lanes.map((lane, idx) => (
                  <div
                    key={lane.id}
                    className={cn(
                      'absolute left-0 right-0 border-y border-border/60 bg-transparent',
                      canvasDropLaneId === lane.id &&
                        canvasDraggingLaneId !== lane.id &&
                        'ring-1 ring-inset ring-primary/40',
                    )}
                    style={{ top: lane.y, height: lane.height }}
                  >
                    <div className="pointer-events-auto absolute left-2 top-1 flex items-center gap-1 rounded-md border border-border/80 bg-card/90 px-1 py-0.5 shadow-sm">
                      {designMode ? (
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            if (resizingLaneId) return;
                            e.preventDefault();
                            e.stopPropagation();
                            laneDragRef.current = { sourceId: lane.id, dropId: lane.id };
                            setCanvasDraggingLaneId(lane.id);
                            setCanvasDropLaneId(lane.id);
                          }}
                          className="rounded p-0.5 text-muted-foreground hover:bg-accent"
                          title="Reordenar lane"
                          aria-label="Reordenar lane"
                        >
                          <GripVertical className="size-3.5" />
                        </button>
                      ) : null}
                      <Input
                        value={laneNames[lane.id] ?? lane.name}
                        onChange={(e) =>
                          setLaneNames((prev) => ({ ...prev, [lane.id]: e.target.value }))
                        }
                        onBlur={() =>
                          renameLaneInSelectedProcess(lane.id, laneNames[lane.id] ?? lane.name)
                        }
                        onClick={(e) => e.stopPropagation()}
                        className="h-6 w-[140px] border-0 bg-transparent px-1 text-[11px] font-medium shadow-none focus-visible:ring-1"
                      />
                      {designMode ? (
                        <>
                          <button
                            type="button"
                            className="rounded p-0.5 text-muted-foreground hover:bg-accent"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              resizeLaneInSelectedProcess(lane.id, lane.height - 20);
                            }}
                            title="Reducir alto"
                            aria-label={`Reducir alto de ${lane.name}`}
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            className="rounded p-0.5 text-muted-foreground hover:bg-accent"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              resizeLaneInSelectedProcess(lane.id, lane.height + 20);
                            }}
                            title="Aumentar alto"
                            aria-label={`Aumentar alto de ${lane.name}`}
                          >
                            <Plus className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            className="rounded p-0.5 text-destructive hover:bg-destructive/10"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const ok = window.confirm(`¿Eliminar lane "${lane.name}"?`);
                              if (!ok) return;
                              const { error } = deleteLaneInSelectedProcess(lane.id);
                              if (error) toast.info(error);
                            }}
                            title="Eliminar lane"
                            aria-label={`Eliminar lane ${lane.name}`}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </>
                      ) : null}
                    </div>
                    <div className="absolute left-0 top-0 h-full w-1 bg-primary/15" />
                    {idx === 0 ? (
                      <div className="absolute left-2 -top-5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {selectedProcess.pools[0]?.name ?? 'Pool'}
                      </div>
                    ) : null}
                    {designMode ? (
                      <button
                        type="button"
                        className="pointer-events-auto absolute bottom-[-4px] left-0 right-0 z-20 h-2 cursor-row-resize bg-primary/0 hover:bg-primary/20"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setResizingLaneId(lane.id);
                        }}
                        aria-label={`Redimensionar ${lane.name}`}
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            </Panel>
          </>
        ) : null}
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} className="bg-muted/20" />
        <Controls className="!m-2 !rounded-lg !border-border !bg-card !shadow-md" />
        <MiniMap
          className="!m-2 !rounded-lg !border !border-border !bg-card"
          maskColor="rgb(0 0 0 / 12%)"
        />

      </ReactFlow>
      </div>
    </div>
  );
}
