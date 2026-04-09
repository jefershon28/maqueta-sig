import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { DesignerNode, ProcessSubActivity, SimulationNodeStatus } from '../types';
import { cn } from '../../../../app/components/ui/utils';
import { CheckCircle2, CircleDot, Diamond, FileText, GitPullRequest, Layers, Link2, Square } from 'lucide-react';

function countSubActivitiesTree(nodes: ProcessSubActivity[] | undefined): number {
  if (!nodes?.length) return 0;
  let c = 0;
  const walk = (arr: ProcessSubActivity[]) => {
    for (const n of arr) {
      c += 1;
      if (n.children?.length) walk(n.children);
    }
  };
  walk(nodes);
  return c;
}

/** Documentos a nivel tarea + todos los anidados en subactividades. */
function countDocumentsInSubTree(nodes: ProcessSubActivity[] | undefined): number {
  if (!nodes?.length) return 0;
  let n = 0;
  const walk = (arr: ProcessSubActivity[]) => {
    for (const x of arr) {
      n += x.documents?.length ?? 0;
      if (x.children?.length) walk(x.children);
    }
  };
  walk(nodes);
  return n;
}

type P = NodeProps<DesignerNode>;

function simBorder(
  simulationStatus: SimulationNodeStatus | undefined,
  selected: boolean,
  defaultBorder: string,
) {
  const sel = selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : '';
  if (simulationStatus === 'completado') {
    return cn('border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35', sel);
  }
  if (simulationStatus === 'en_progreso') {
    return cn('border-amber-400 bg-amber-50 dark:bg-amber-950/35 shadow-md shadow-amber-500/20', sel);
  }
  if (simulationStatus === 'pendiente') {
    return cn('border-slate-300 bg-muted/60 text-muted-foreground', sel);
  }
  return cn(defaultBorder, sel);
}

export function PdStartNode({ data, selected }: P) {
  const sim = data.simulationStatus;
  return (
    <div
      className={cn(
        'flex size-[72px] flex-col items-center justify-center rounded-full border-[3px] bg-card text-xs font-semibold transition-colors duration-200',
        simBorder(sim, selected, 'border-emerald-600 text-emerald-800 dark:text-emerald-200'),
      )}
    >
      <CircleDot className="mb-0.5 size-5 text-emerald-600" aria-hidden />
      <span className="max-w-[64px] truncate px-0.5">{data.label}</span>
      <Handle type="source" position={Position.Right} className="!size-3 !border-2 !bg-emerald-600" />
    </div>
  );
}

export function PdEndNode({ data, selected }: P) {
  const sim = data.simulationStatus;
  return (
    <div
      className={cn(
        'flex size-[72px] flex-col items-center justify-center rounded-full border-[3px] bg-card text-xs font-semibold transition-colors duration-200',
        simBorder(sim, selected, 'border-red-500 text-red-800 dark:text-red-200'),
      )}
    >
      <CheckCircle2 className="mb-0.5 size-5 text-red-500" aria-hidden />
      <span className="max-w-[64px] truncate px-0.5">{data.label}</span>
      <Handle type="target" position={Position.Left} className="!size-3 !border-2 !bg-red-500" />
    </div>
  );
}

export function PdTaskNode({ data, selected }: P) {
  const sim = data.simulationStatus;
  const docN =
    (data.taskDocuments?.length ?? 0) + countDocumentsInSubTree(data.subActivities);
  const subN = countSubActivitiesTree(data.subActivities);
  const linked = Boolean(data.linkedProcessId);
  return (
    <div
      className={cn(
        'min-w-[140px] rounded-xl border-2 bg-card px-3 py-2.5 text-center text-sm font-medium shadow-sm transition-colors duration-200',
        simBorder(sim, selected, 'border-slate-400'),
      )}
    >
      <Handle type="target" position={Position.Left} className="!size-3 !bg-slate-500" />
      <div className="flex items-center justify-center gap-1.5">
        <Square className="size-4 shrink-0 text-slate-500" aria-hidden />
        <span className="leading-tight">{data.label}</span>
      </div>
      {docN > 0 || subN > 0 || linked ? (
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1 text-[10px] text-muted-foreground">
          {docN > 0 ? (
            <span className="inline-flex items-center gap-0.5 rounded bg-muted px-1 py-0.5">
              <FileText className="size-3" aria-hidden />
              {docN}
            </span>
          ) : null}
          {subN > 0 ? (
            <span className="inline-flex items-center gap-0.5 rounded bg-muted px-1 py-0.5">
              <Layers className="size-3" aria-hidden />
              {subN}
            </span>
          ) : null}
          {linked ? (
            <span className="inline-flex items-center gap-0.5 rounded bg-primary/10 px-1 py-0.5 text-primary" title="Subproceso vinculado">
              <Link2 className="size-3" aria-hidden />
            </span>
          ) : null}
        </div>
      ) : null}
      <Handle type="source" position={Position.Right} className="!size-3 !bg-slate-500" />
    </div>
  );
}

export function PdApprovalNode({ data, selected }: P) {
  const sim = data.simulationStatus;
  return (
    <div
      className={cn(
        'min-w-[150px] rounded-lg border-2 border-dashed bg-card px-3 py-2.5 text-center text-sm font-medium shadow-sm transition-colors duration-200',
        simBorder(sim, selected, 'border-amber-500/80'),
      )}
      style={{ transform: 'rotate(0deg)' }}
    >
      <Handle type="target" position={Position.Left} className="!size-3 !bg-amber-600" />
      <div className="flex items-center justify-center gap-1.5">
        <GitPullRequest className="size-4 shrink-0 text-amber-600" aria-hidden />
        <span className="leading-tight">{data.label}</span>
      </div>
      <Handle type="source" position={Position.Right} className="!size-3 !bg-amber-600" />
    </div>
  );
}

export function PdGatewayNode({ data, selected }: P) {
  const sim = data.simulationStatus;
  return (
    <div className="relative size-[86px]">
      <Handle type="target" position={Position.Left} className="!size-3 !bg-violet-600" />
      <div
        className={cn(
          'absolute left-1/2 top-1/2 flex size-[62px] -translate-x-1/2 -translate-y-1/2 rotate-45 items-center justify-center rounded-md border-2 bg-card shadow-sm transition-colors duration-200',
          simBorder(sim, selected, 'border-violet-500'),
        )}
      >
        <div className="-rotate-45 text-center">
          <Diamond className="mx-auto mb-0.5 size-4 text-violet-600" aria-hidden />
          <span className="block max-w-[52px] truncate px-0.5 text-[11px] font-semibold leading-tight">
            {data.label}
          </span>
        </div>
      </div>
      <Handle
        id="yes"
        type="source"
        position={Position.Right}
        style={{ top: '34%' }}
        className="!size-3 !bg-emerald-600"
      />
      <Handle
        id="no"
        type="source"
        position={Position.Right}
        style={{ top: '66%' }}
        className="!size-3 !bg-rose-500"
      />
      <span className="absolute right-[-26px] top-[24px] text-[9px] font-semibold text-emerald-700">
        Si
      </span>
      <span className="absolute right-[-26px] top-[50px] text-[9px] font-semibold text-rose-700">
        No
      </span>
    </div>
  );
}

export const processDesignerNodeTypes = {
  pdStart: PdStartNode,
  pdEnd: PdEndNode,
  pdTask: PdTaskNode,
  pdApproval: PdApprovalNode,
  pdGateway: PdGatewayNode,
};
