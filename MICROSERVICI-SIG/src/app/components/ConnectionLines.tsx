import { useProcess } from '../../contexts/ProcessContext';
import { cn } from './ui/utils';
import { toast } from 'sonner';

interface ConnectionLinesProps {
  swimlanes: string[];
}

export function ConnectionLines({ swimlanes }: ConnectionLinesProps) {
  const { activities, connections, isEditMode, deleteConnection } = useProcess();

  const handleDeleteConnection = (connId: string) => {
    if (confirm('¿Eliminar esta conexión?')) {
      deleteConnection(connId);
      toast.success('Conexión eliminada');
    }
  };

  return (
    <svg
      className="absolute top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: 5 }}
    >
      {connections.map((conn) => {
        const fromActivity = activities.find(a => a.id === conn.from);
        const toActivity = activities.find(a => a.id === conn.to);

        if (!fromActivity || !toActivity) return null;

        const fromLaneIndex = swimlanes.indexOf(fromActivity.swimlane);
        const toLaneIndex = swimlanes.indexOf(toActivity.swimlane);

        if (fromLaneIndex === -1 || toLaneIndex === -1) return null;

        // Ajustando las medidas reales del layout
        const headerHeight = 64; // Altura del header ajustada
        const laneHeight = 164; // Altura de cada lane ajustada (140 min + padding)
        const labelWidth = 200; // Ancho de la columna de labels
        const paddingOffset = 24; // Padding del contenedor

        // Calculate node centers
        const fromWidth = fromActivity.type === 'event' ? 64 : 160;
        const fromHeight = fromActivity.type === 'event' ? 64 : 80;
        const toWidth = toActivity.type === 'event' ? 64 : 160;
        const toHeight = toActivity.type === 'event' ? 64 : 80;

        const startX = labelWidth + paddingOffset + fromActivity.position.x + fromWidth / 2;
        const startY = headerHeight + (fromLaneIndex * laneHeight) + paddingOffset + fromActivity.position.y + fromHeight / 2;
        const endX = labelWidth + paddingOffset + toActivity.position.x + toWidth / 2;
        const endY = headerHeight + (toLaneIndex * laneHeight) + paddingOffset + toActivity.position.y + toHeight / 2;

        // Calculate arrow endpoint (offset from center to edge of node)
        const dx = endX - startX;
        const dy = endY - startY;
        const angle = Math.atan2(dy, dx);
        
        // Determinar desde qué borde sale y a qué borde llega
        const fromOffsetX = Math.cos(angle) * (fromWidth / 2);
        const fromOffsetY = Math.sin(angle) * (fromHeight / 2);
        const toOffsetX = Math.cos(angle) * (toWidth / 2);
        const toOffsetY = Math.sin(angle) * (toHeight / 2);

        const finalStartX = startX + fromOffsetX;
        const finalStartY = startY + fromOffsetY;
        const finalEndX = endX - toOffsetX - Math.cos(angle) * 8; // Offset para la punta de flecha
        const finalEndY = endY - toOffsetY - Math.sin(angle) * 8;

        // Crear un path curvo para conexiones más elegantes
        const controlPointOffset = Math.abs(dx) / 3;
        const midX = (finalStartX + finalEndX) / 2;
        const midY = (finalStartY + finalEndY) / 2;
        
        // Path con curva suave
        const pathD = `M ${finalStartX} ${finalStartY} Q ${midX + controlPointOffset} ${midY}, ${finalEndX} ${finalEndY}`;

        return (
          <g key={conn.id} className="group">
            <path
              d={pathD}
              stroke="#94a3b8"
              strokeWidth="1.5"
              fill="none"
              markerEnd="url(#arrowhead)"
              className={cn(
                'transition-all',
                isEditMode && 'cursor-pointer hover:stroke-red-500 hover:stroke-[2.5] pointer-events-auto'
              )}
              onClick={() => isEditMode && handleDeleteConnection(conn.id)}
            />
            {isEditMode && (
              <circle
                cx={(finalStartX + finalEndX) / 2}
                cy={(finalStartY + finalEndY) / 2}
                r="8"
                fill="white"
                stroke="#ef4444"
                strokeWidth="2"
                className="cursor-pointer opacity-0 group-hover:opacity-100 pointer-events-auto transition-opacity"
                onClick={() => handleDeleteConnection(conn.id)}
              >
                <title>Clic para eliminar conexión</title>
              </circle>
            )}
          </g>
        );
      })}
      <defs>
        <marker
          id="arrowhead"
          markerWidth="8"
          markerHeight="8"
          refX="7"
          refY="4"
          orient="auto"
        >
          <polygon points="0 0, 8 4, 0 8" fill="#94a3b8" />
        </marker>
      </defs>
    </svg>
  );
}