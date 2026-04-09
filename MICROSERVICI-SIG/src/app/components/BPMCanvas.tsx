import { useState } from 'react';
import { Activity, ProcessDetail } from '../../data/mockData';
import { ActivityNode } from './ActivityNode';
import { GatewayNode } from './GatewayNode';
import { SubprocessNode } from './SubprocessNode';
import { ConnectionLine } from './ConnectionLine';
import { cn } from './ui/utils';

interface BPMCanvasProps {
  processDetail: ProcessDetail;
  onActivityClick: (activityId: string) => void;
  /** Clic en una flecha (zona amplia); el padre suele confirmar y borrar. */
  onConnectionClick?: (connectionId: string) => void;
  /** Modo dos clics para crear flechas (origen → destino). */
  linkMode?: boolean;
  /** Nodo elegido como origen de la nueva conexión. */
  linkSourceId?: string | null;
}

export function BPMCanvas({
  processDetail,
  onActivityClick,
  onConnectionClick,
  linkMode = false,
  linkSourceId = null,
}: BPMCanvasProps) {
  const { swimlanes, activities, connections } = processDetail;
  const [hoveredActivity, setHoveredActivity] = useState<string | null>(null);

  const swimlaneHeight = 180;
  const swimlaneWidth = 1200;
  const svgW = swimlaneWidth + 100;
  const svgH = swimlanes.length * swimlaneHeight + 100;

  const getNodeDimensions = (activity: Activity) => {
    if (activity.type === 'event') return { width: 56, height: 56, centerX: 28, centerY: 28 };
    if (activity.type === 'gateway') return { width: 64, height: 64, centerX: 32, centerY: 32 };
    if (activity.type === 'subprocess') return { width: 152, height: 84, centerX: 76, centerY: 42 };
    return { width: 144, height: 80, centerX: 72, centerY: 40 };
  };

  return (
    <div
      className={cn(
        'relative h-full overflow-auto bg-slate-50',
        linkMode && 'ring-inset ring-2 ring-primary/25',
      )}
    >
      <svg
        width={svgW}
        height={svgH}
        className="pointer-events-none absolute top-0 left-0 z-0"
        aria-hidden
      >
        {swimlanes.map((lane, index) => (
          <g key={lane}>
            <rect
              x={0}
              y={index * swimlaneHeight}
              width={swimlaneWidth + 100}
              height={swimlaneHeight}
              fill={index % 2 === 0 ? '#f8fafc' : '#ffffff'}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
            <text
              x={20}
              y={index * swimlaneHeight + 30}
              fill="#475569"
              fontSize="14"
              fontWeight="600"
            >
              {lane}
            </text>
          </g>
        ))}
      </svg>

      <svg
        width={svgW}
        height={svgH}
        className="absolute top-0 left-0 z-[5] pointer-events-none"
      >
        {connections.map((conn) => {
          const fromActivity = activities.find((a) => a.id === conn.from);
          const toActivity = activities.find((a) => a.id === conn.to);
          if (!fromActivity || !toActivity) return null;

          const fromLaneIndex = swimlanes.indexOf(fromActivity.swimlane);
          const toLaneIndex = swimlanes.indexOf(toActivity.swimlane);

          const fromDim = getNodeDimensions(fromActivity);
          const toDim = getNodeDimensions(toActivity);

          return (
            <ConnectionLine
              key={conn.id}
              connectionId={conn.id}
              from={{
                x: fromActivity.position.x + fromDim.width,
                y: fromLaneIndex * swimlaneHeight + fromActivity.position.y + fromDim.centerY,
              }}
              to={{
                x: toActivity.position.x,
                y: toLaneIndex * swimlaneHeight + toActivity.position.y + toDim.centerY,
              }}
              onConnectionClick={onConnectionClick}
            />
          );
        })}
      </svg>

      {/* Activity nodes */}
      {activities.map((activity) => {
        const laneIndex = swimlanes.indexOf(activity.swimlane);
        const isLinkSource = linkMode && linkSourceId === activity.id;
        return (
          <div
            key={activity.id}
            style={{
              position: 'absolute',
              left: activity.position.x,
              top: laneIndex * swimlaneHeight + activity.position.y,
            }}
            onMouseEnter={() => setHoveredActivity(activity.id)}
            onMouseLeave={() => setHoveredActivity(null)}
            className={cn(
              'z-10 rounded-md transition-shadow',
              isLinkSource && 'z-20 ring-2 ring-primary ring-offset-2 ring-offset-slate-50',
              linkMode && !isLinkSource && 'cursor-pointer hover:opacity-90',
            )}
          >
            {activity.type === 'gateway' ? (
              <GatewayNode
                activity={activity}
                isHovered={hoveredActivity === activity.id}
                onClick={() => onActivityClick(activity.id)}
              />
            ) : activity.type === 'subprocess' ? (
              <SubprocessNode
                activity={activity}
                isHovered={hoveredActivity === activity.id}
                onClick={() => onActivityClick(activity.id)}
              />
            ) : (
              <ActivityNode
                activity={activity}
                isHovered={hoveredActivity === activity.id}
                onClick={() => onActivityClick(activity.id)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}