import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import type { SigMiniNodeData } from '../sigSubflowLayout';
import { cn } from '../../../../app/components/ui/utils';
import { FileText, GitBranch, Link2, PencilLine, Square } from 'lucide-react';

const KIND: Record<
  SigMiniNodeData['kind'],
  { label: string; border: string; icon: typeof Square }
> = {
  task: { label: 'Tarea', border: 'border-slate-400', icon: Square },
  document: { label: 'Doc', border: 'border-sky-500', icon: FileText },
  review: { label: 'Revisión', border: 'border-amber-500', icon: PencilLine },
  subprocess: { label: 'Subproceso', border: 'border-violet-500', icon: GitBranch },
};

type SigMiniProps = NodeProps<Node<SigMiniNodeData>>;

export function SigActivityMiniNode({ data }: SigMiniProps) {
  const k = KIND[data.kind];
  const Icon = k.icon;
  return (
    <div
      className={cn(
        'min-w-[160px] max-w-[220px] rounded-lg border-2 bg-card px-2 py-1.5 text-left shadow-sm',
        k.border,
      )}
    >
      <Handle type="target" position={Position.Left} className="!size-2.5 !bg-slate-400" />
      <div className="flex items-start gap-1.5">
        <Icon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold leading-tight">{data.title}</p>
          <p className="text-[9px] text-muted-foreground">{k.label}</p>
          {data.kind === 'subprocess' && data.linkedProcessName ? (
            <p className="mt-0.5 truncate text-[9px] text-violet-700 dark:text-violet-300">
              <Link2 className="mr-0.5 inline size-2.5" aria-hidden />
              {data.linkedProcessName}
            </p>
          ) : null}
          {data.docCount > 0 ? (
            <p className="mt-0.5 flex items-center gap-0.5 text-[9px] text-muted-foreground">
              <FileText className="size-2.5" aria-hidden />
              {data.docCount} doc.{data.docCount === 1 ? '' : 's'}
            </p>
          ) : null}
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="!size-2.5 !bg-slate-400" />
    </div>
  );
}

export const sigMiniNodeTypes = {
  sigActivity: SigActivityMiniNode,
};
