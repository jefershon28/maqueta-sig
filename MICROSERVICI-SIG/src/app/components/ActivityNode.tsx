import { motion } from 'motion/react';
import { Badge } from './ui/badge';
import { Activity } from '../../data/mockData';

interface ActivityNodeProps {
  activity: Activity;
  isHovered: boolean;
  onClick: () => void;
}

export function ActivityNode({ activity, isHovered, onClick }: ActivityNodeProps) {
  const isEvent = activity.type === 'event';
  const hasDocuments = activity.documentIds && activity.documentIds.length > 0;

  if (isEvent) {
    const isStart =
      activity.eventType === 'start' ||
      (activity.eventType !== 'end' && activity.name.toLowerCase().includes('inicio'));
    const color = isStart ? '#10b981' : '#ef4444';
    
    return (
      <motion.div
        whileHover={{ scale: 1.15 }}
        className="relative cursor-pointer"
        onClick={onClick}
      >
        <div
          className="w-14 h-14 rounded-full border-[3px] flex items-center justify-center shadow-md"
          style={{
            borderColor: color,
            backgroundColor: isStart ? '#d1fae5' : '#fee2e2',
          }}
        />
        <div className="absolute top-16 left-1/2 -translate-x-1/2 text-xs text-slate-700 whitespace-nowrap font-medium">
          {activity.name}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -3 }}
      className="relative cursor-pointer"
      onClick={onClick}
    >
      <div
        className={`
          w-36 h-20 rounded-lg border-[3px] bg-white shadow-md
          flex items-center justify-center p-3 text-center
          transition-all duration-200
          ${isHovered ? 'border-emerald-500 shadow-xl bg-emerald-50/30' : 'border-slate-400'}
        `}
      >
        <span className="text-sm font-medium text-slate-900 leading-tight">
          {activity.name}
        </span>
      </div>
      
      {hasDocuments && (
        <Badge
          className="absolute -top-2 -right-2 bg-emerald-600 text-white border-2 border-white shadow-lg text-xs font-bold"
        >
          {activity.documentIds.length}
        </Badge>
      )}
    </motion.div>
  );
}