import { useEffect, useMemo } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../../../app/components/ui/dialog';
import { Button } from '../../../../app/components/ui/button';
import { buildSigMiniFlow } from '../sigSubflowLayout';
import type { ProcessSubActivity } from '../types';
import { sigMiniNodeTypes } from './SigMiniFlowNodes';
import { LayoutGrid } from 'lucide-react';

function FitViewOnMount() {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const t = window.setTimeout(() => {
      fitView({ padding: 0.18, duration: 280 });
    }, 80);
    return () => clearTimeout(t);
  }, [fitView]);
  return null;
}

function SigFlowInner({
  subActivities,
  processNameById,
}: {
  subActivities: ProcessSubActivity[];
  processNameById: Record<string, string>;
}) {
  const { nodes, edges } = useMemo(
    () => buildSigMiniFlow(subActivities, processNameById),
    [subActivities, processNameById],
  );
  const flowKey = useMemo(() => JSON.stringify(subActivities), [subActivities]);

  return (
    <ReactFlow
      key={flowKey}
      defaultNodes={nodes}
      defaultEdges={edges}
      nodeTypes={sigMiniNodeTypes}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={true}
      panOnScroll
      zoomOnScroll
      minZoom={0.15}
      maxZoom={1.6}
      className="rounded-lg bg-muted/15"
      proOptions={{ hideAttribution: true }}
    >
      <FitViewOnMount />
      <Background variant={BackgroundVariant.Dots} gap={14} size={1} className="bg-muted/10" />
      <Controls className="!m-1 !rounded-md !border-border !bg-card !text-foreground" />
      <MiniMap
        className="!m-1 !rounded-md !border !border-border !bg-card"
        maskColor="rgb(0 0 0 / 14%)"
      />
    </ReactFlow>
  );
}

function SigFlowWithProvider({
  subActivities,
  processNameById,
}: {
  subActivities: ProcessSubActivity[];
  processNameById: Record<string, string>;
}) {
  return (
    <div className="h-[min(520px,70vh)] w-full min-h-[280px]">
      <ReactFlowProvider>
        <SigFlowInner subActivities={subActivities} processNameById={processNameById} />
      </ReactFlowProvider>
    </div>
  );
}

export function SigSubflowMiniCanvas({
  open,
  onOpenChange,
  taskLabel,
  subActivities,
  processCatalog,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskLabel: string;
  subActivities: ProcessSubActivity[];
  processCatalog: { id: string; name: string }[];
}) {
  const processNameById = useMemo(
    () => Object.fromEntries(processCatalog.map((p) => [p.id, p.name])),
    [processCatalog],
  );

  const hasTree = subActivities.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl">
        <DialogHeader className="border-b border-border px-5 py-4 pr-12 text-left">
          <DialogTitle className="flex items-center gap-2 text-base">
            <LayoutGrid className="size-4 text-primary" aria-hidden />
            Mini lienzo SIG — {taskLabel || 'Tarea'}
          </DialogTitle>
          <DialogDescription>
            Vista en diagrama del árbol de subactividades (solo lectura). Los cambios se hacen en
            la lista y en documentos; vuelve a abrir para actualizar la vista.
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 px-2 pb-3 pt-2">
          {!hasTree ? (
            <div className="flex h-[min(320px,40vh)] items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center text-sm text-muted-foreground">
              Aún no hay subactividades. Añade al menos una en la sección «Subactividades» del panel.
            </div>
          ) : (
            <SigFlowWithProvider subActivities={subActivities} processNameById={processNameById} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Botón reutilizable para abrir el mini-lienzo desde el panel SIG */
export function SigSubflowOpenButton({
  disabled,
  onClick,
}: {
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button type="button" size="sm" variant="outline" className="h-8 gap-1.5 text-xs" disabled={disabled} onClick={onClick}>
      <LayoutGrid className="size-3.5" aria-hidden />
      Mini lienzo
    </Button>
  );
}
