import { motion } from 'motion/react';
import { Layers } from 'lucide-react';
import { Badge } from './ui/badge';
import type { Activity } from '../../data/mockData';
import { cn } from './ui/utils';

interface SubprocessNodeProps {
  activity: Activity;
  isHovered: boolean;
  onClick: () => void;
}

export function SubprocessNode({ activity, isHovered, onClick }: SubprocessNodeProps) {
  const hasDocs = activity.documentIds.length > 0;
  const isReusable = Boolean(activity.reusableRef);
  const hasInner = Boolean(activity.embeddedDetail?.activities?.length);

  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -2 }}
      className="relative cursor-pointer"
      onClick={onClick}
    >
      <div
        className={cn(
          'flex h-[5.25rem] w-[9.5rem] flex-col justify-between rounded-lg border-[3px] border-dashed bg-card p-2 shadow-md transition-all duration-200',
          isHovered ? 'border-primary shadow-lg ring-2 ring-primary/20' : 'border-slate-400',
        )}
      >
        <div className="flex items-start justify-between gap-1">
          <Layers className="size-4 shrink-0 text-primary" aria-hidden />
          {isReusable ? (
            <Badge variant="secondary" className="max-w-[5.5rem] truncate px-1 text-[10px]">
              Reutilizable
            </Badge>
          ) : hasInner ? (
            <Badge variant="outline" className="px-1 text-[10px]">
              Embebido
            </Badge>
          ) : null}
        </div>
        <span className="line-clamp-2 text-center text-xs font-semibold leading-tight text-foreground">
          {activity.name}
        </span>
      </div>

      {hasDocs && (
        <Badge className="absolute -right-1 -top-1 flex size-5 items-center justify-center border-2 border-background bg-primary p-0 text-[10px] font-bold text-primary-foreground shadow-md">
          {activity.documentIds.length}
        </Badge>
      )}
    </motion.div>
  );
}
