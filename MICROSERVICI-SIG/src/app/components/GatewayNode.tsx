import { motion } from 'motion/react';
import { Activity } from '../../data/mockData';

interface GatewayNodeProps {
  activity: Activity;
  isHovered: boolean;
  onClick: () => void;
}

export function GatewayNode({ activity, isHovered, onClick }: GatewayNodeProps) {
  const getGatewaySymbol = () => {
    switch (activity.gatewayType) {
      case 'exclusive':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" className="text-slate-700">
            <path
              d="M 4 12 L 12 4 L 20 12 L 12 20 Z M 8 12 L 16 12 M 12 8 L 12 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </svg>
        );
      case 'parallel':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" className="text-slate-700">
            <path
              d="M 8 12 L 16 12 M 12 8 L 12 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        );
      case 'inclusive':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" className="text-slate-700">
            <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
        );
      default:
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" className="text-slate-700">
            <path
              d="M 8 12 L 16 12 M 12 8 L 12 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </svg>
        );
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.1 }}
      className="relative cursor-pointer"
      onClick={onClick}
    >
      <div
        className={`
          w-16 h-16 transform rotate-45
          border-3 bg-amber-50
          flex items-center justify-center
          transition-all duration-200
          ${isHovered ? 'border-amber-500 shadow-lg bg-amber-100' : 'border-amber-400 shadow-md'}
        `}
        style={{ borderWidth: '3px' }}
      >
        <div className="transform -rotate-45">
          {getGatewaySymbol()}
        </div>
      </div>
      
      <div className="absolute top-[70px] left-1/2 -translate-x-1/2 text-xs text-slate-700 whitespace-nowrap font-medium">
        {activity.name}
      </div>
    </motion.div>
  );
}
