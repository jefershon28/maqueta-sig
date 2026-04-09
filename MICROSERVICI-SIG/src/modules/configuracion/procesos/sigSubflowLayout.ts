import { MarkerType, type Edge, type Node } from '@xyflow/react';
import type { ProcessSubActivity } from './types';

const HORIZ = 240;
const NODE_BLOCK = 76;
const GAP_AFTER_SUBTREE = 28;

export type SigMiniNodeData = {
  title: string;
  kind: ProcessSubActivity['kind'];
  docCount: number;
  linkedProcessId?: string;
  linkedProcessName?: string;
};

function layoutSubtree(
  node: ProcessSubActivity,
  depth: number,
  yStart: number,
): { nodes: Node<SigMiniNodeData>[]; edges: Edge[]; bottomY: number } {
  const nodes: Node<SigMiniNodeData>[] = [];
  const edges: Edge[] = [];

  const docCount = node.documents?.length ?? 0;

  nodes.push({
    id: node.id,
    type: 'sigActivity',
    position: { x: depth * HORIZ, y: yStart },
    data: {
      title: node.title,
      kind: node.kind,
      docCount,
      linkedProcessId: node.linkedProcessId,
    },
  });

  if (!node.children?.length) {
    return { nodes, edges, bottomY: yStart + NODE_BLOCK };
  }

  let cursorY = yStart + NODE_BLOCK + 16;
  let maxBottom = yStart + NODE_BLOCK;

  for (const child of node.children) {
    const sub = layoutSubtree(child, depth + 1, cursorY);
    nodes.push(...sub.nodes);
    edges.push(...sub.edges);
    edges.push({
      id: `e-${node.id}-${child.id}`,
      source: node.id,
      target: child.id,
      markerEnd: { type: MarkerType.ArrowClosed },
    });
    cursorY = sub.bottomY + GAP_AFTER_SUBTREE;
    maxBottom = Math.max(maxBottom, sub.bottomY);
  }

  return { nodes, edges, bottomY: maxBottom };
}

/** Convierte el árbol de subactividades en nodos/aristas para el mini-lienzo. */
export function buildSigMiniFlow(
  roots: ProcessSubActivity[],
  processNameById?: Record<string, string>,
): { nodes: Node<SigMiniNodeData>[]; edges: Edge[] } {
  const allNodes: Node<SigMiniNodeData>[] = [];
  const allEdges: Edge[] = [];
  let y = 0;

  for (const root of roots) {
    const res = layoutSubtree(root, 0, y);
    allNodes.push(...res.nodes);
    allEdges.push(...res.edges);
    y = res.bottomY + 48;
  }

  if (processNameById) {
    for (const n of allNodes) {
      const pid = n.data.linkedProcessId;
      if (pid && processNameById[pid]) {
        n.data = { ...n.data, linkedProcessName: processNameById[pid] };
      }
    }
  }

  return { nodes: allNodes, edges: allEdges };
}
