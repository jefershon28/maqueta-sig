interface ConnectionLineProps {
  from: { x: number; y: number };
  to: { x: number; y: number };
  connectionId: string;
  /** Si se define, la flecha tiene zona clic amplia y llama al hacer clic (tras confirmar en el padre). */
  onConnectionClick?: (connectionId: string) => void;
}

function safeMarkerId(connectionId: string) {
  return `arrow-${connectionId.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

export function ConnectionLine({ from, to, connectionId, onConnectionClick }: ConnectionLineProps) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  const controlPoint1X = from.x + dx * 0.5;
  const controlPoint1Y = from.y;
  const controlPoint2X = from.x + dx * 0.5;
  const controlPoint2Y = to.y;

  const path = `M ${from.x} ${from.y} C ${controlPoint1X} ${controlPoint1Y}, ${controlPoint2X} ${controlPoint2Y}, ${to.x} ${to.y}`;

  const markerId = safeMarkerId(connectionId);
  const markerUrl = `url(#${markerId})`;

  return (
    <g className={onConnectionClick ? 'group/conn' : undefined}>
      <path
        d={path}
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="3"
        opacity="0.3"
        transform="translate(1, 1)"
        pointerEvents="none"
      />
      <path
        d={path}
        fill="none"
        stroke="#64748b"
        strokeWidth="2.5"
        markerEnd={markerUrl}
        pointerEvents="none"
        className={onConnectionClick ? 'transition-colors group-hover/conn:stroke-primary' : undefined}
      />
      {onConnectionClick ? (
        <path
          d={path}
          fill="none"
          stroke="transparent"
          strokeWidth={16}
          style={{ pointerEvents: 'stroke' }}
          cursor="pointer"
          role="button"
          tabIndex={0}
          aria-label="Eliminar conexión"
          onClick={(e) => {
            e.stopPropagation();
            onConnectionClick(connectionId);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onConnectionClick(connectionId);
            }
          }}
        >
          <title>Clic para eliminar esta conexión</title>
        </path>
      ) : null}
      <defs>
        <marker
          id={markerId}
          markerWidth="12"
          markerHeight="12"
          refX="10"
          refY="4"
          orient="auto"
        >
          <polygon points="0 0, 12 4, 0 8" fill="#64748b" />
        </marker>
      </defs>
    </g>
  );
}
