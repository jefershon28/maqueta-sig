import { Check, Circle, Loader2 } from 'lucide-react';
import { cn } from '../../../../app/components/ui/utils';
import type { DesignerNode, SimulationNodeStatus } from '../types';

interface FlowStepperProps {
  path: DesignerNode[];
  nodeStatuses: Record<string, SimulationNodeStatus>;
  currentStepId: string | null;
}

export function FlowStepper({ path, nodeStatuses, currentStepId }: FlowStepperProps) {
  if (path.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-4 text-center text-xs text-muted-foreground">
        Añade un nodo Inicio y conexiones para ver el recorrido lineal del proceso.
      </p>
    );
  }

  return (
    <ol className="space-y-0">
      {path.map((n, i) => {
        const st = nodeStatuses[n.id];
        const isCurrent = currentStepId === n.id;
        const done = st === 'completado';
        const pending = st === 'pendiente' || st === undefined;
        const progress = st === 'en_progreso';

        return (
          <li key={n.id} className="relative flex gap-3 pb-6 last:pb-0">
            {i < path.length - 1 ? (
              <span
                className="absolute left-[13px] top-8 h-[calc(100%-8px)] w-px bg-border"
                aria-hidden
              />
            ) : null}
            <span
              className={cn(
                'relative z-[1] flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors',
                done && 'border-emerald-500 bg-emerald-500 text-white',
                progress && 'border-amber-400 bg-amber-400 text-white shadow-md shadow-amber-500/30',
                pending && !isCurrent && 'border-muted-foreground/30 bg-muted text-muted-foreground',
                isCurrent && progress && 'ring-2 ring-amber-500/50 ring-offset-2',
              )}
            >
              {done ? <Check className="size-3.5" strokeWidth={3} /> : progress ? <Loader2 className="size-3.5 animate-spin" /> : <Circle className="size-3" />}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-medium leading-tight">{n.data.label}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">
                {n.data.kind === 'start'
                  ? 'Inicio'
                  : n.data.kind === 'end'
                    ? 'Fin'
                    : n.data.kind === 'gateway'
                      ? 'Gateway'
                    : n.data.kind === 'approval'
                      ? 'Aprobación'
                      : 'Tarea'}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
