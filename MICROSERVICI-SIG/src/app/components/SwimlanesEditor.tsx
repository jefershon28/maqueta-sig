import { useState, useRef } from 'react';
import { useDrop } from 'react-dnd';
import { DraggableNode } from './DraggableNode';
import { useProcess } from '../../contexts/ProcessContext';
import { DocumentPanel } from './DocumentPanel';
import { ConnectionLines } from './ConnectionLines';
import { Badge } from './ui/badge';
import { cn } from './ui/utils';
import { Edit, Trash2, Check, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner';

export function SwimlanesEditor() {
  const {
    activities,
    swimlanes,
    connections,
    isEditMode,
    moveActivity,
    deleteSwimlane,
    updateSwimlane,
    addConnection,
    deleteConnection,
  } = useProcess();

  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingSwimlane, setEditingSwimlane] = useState<string | null>(null);
  const [editedSwimlaneValue, setEditedSwimlaneValue] = useState('');
  const [connectionMode, setConnectionMode] = useState(false);
  const [connectionFrom, setConnectionFrom] = useState<string | null>(null);

  const handleActivityClick = (activityId: string) => {
    const activity = activities.find(a => a.id === activityId);
    if (activity && activity.documentCount > 0 && !isEditMode) {
      setSelectedActivity(activityId);
      setIsPanelOpen(true);
    }
  };

  const handleStartConnection = (fromId: string) => {
    setConnectionFrom(fromId);
    setConnectionMode(true);
    toast.info('Selecciona el nodo destino');
  };

  const handleCompleteConnection = (toId: string) => {
    if (connectionFrom && connectionFrom !== toId) {
      addConnection(connectionFrom, toId);
      toast.success('Conexión creada');
    }
    setConnectionFrom(null);
    setConnectionMode(false);
  };

  const handleDeleteSwimlane = (lane: string) => {
    if (confirm(`¿Eliminar el swimlane "${lane}" y todas sus actividades?`)) {
      deleteSwimlane(lane);
      toast.success('Swimlane eliminado');
    }
  };

  const handleEditSwimlane = (lane: string) => {
    setEditingSwimlane(lane);
    setEditedSwimlaneValue(lane);
  };

  const handleSaveSwimlane = () => {
    if (!editedSwimlaneValue.trim()) {
      toast.error('El nombre no puede estar vacío');
      return;
    }
    if (editingSwimlane && editedSwimlaneValue !== editingSwimlane) {
      updateSwimlane(editingSwimlane, editedSwimlaneValue);
      toast.success('Swimlane actualizado');
    }
    setEditingSwimlane(null);
  };

  const selectedActivityData = activities.find(a => a.id === selectedActivity);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50">
      {/* Swimlanes Container */}
      <div className="flex-1 overflow-auto p-6 relative">
        <div className="min-w-[1200px] bg-white rounded-xl shadow-sm border border-slate-200 relative">
          {/* Swimlane Headers */}
          <div className="grid grid-cols-[200px_1fr] border-b border-slate-200">
            <div className="p-4 bg-slate-100 border-r border-slate-200 font-semibold text-slate-700">
              Departamento
            </div>
            <div className="p-4 bg-slate-100 font-semibold text-slate-700 flex items-center justify-between">
              <span>Actividades del Proceso</span>
              {connectionMode && (
                <Badge variant="secondary" className="animate-pulse">
                  Modo Conexión: Selecciona destino
                </Badge>
              )}
            </div>
          </div>

          {/* Swimlanes */}
          {swimlanes.map((lane, laneIndex) => (
            <SwimlaneRow
              key={lane}
              lane={lane}
              laneIndex={laneIndex}
              activities={activities.filter(a => a.swimlane === lane)}
              connections={connections}
              isEditMode={isEditMode}
              isEditing={editingSwimlane === lane}
              editedValue={editedSwimlaneValue}
              onEditValueChange={setEditedSwimlaneValue}
              onEdit={() => handleEditSwimlane(lane)}
              onSave={handleSaveSwimlane}
              onCancelEdit={() => setEditingSwimlane(null)}
              onDelete={() => handleDeleteSwimlane(lane)}
              onActivitySelect={handleActivityClick}
              onActivityMove={moveActivity}
              onStartConnection={handleStartConnection}
              onCompleteConnection={handleCompleteConnection}
              connectionMode={connectionMode}
              connectionFrom={connectionFrom}
            />
          ))}
        </div>

        {/* Connection Lines (Global) */}
        <div className="absolute inset-0 pointer-events-none">
          <ConnectionLines swimlanes={swimlanes} />
        </div>
      </div>

      {/* Document Panel */}
      {selectedActivityData && (
        <DocumentPanel
          isOpen={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
          documents={selectedActivityData.documents}
          activityName={selectedActivityData.name}
        />
      )}
    </div>
  );
}

interface SwimlaneRowProps {
  lane: string;
  laneIndex: number;
  activities: any[];
  connections: any[];
  isEditMode: boolean;
  isEditing: boolean;
  editedValue: string;
  onEditValueChange: (value: string) => void;
  onEdit: () => void;
  onSave: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
  onActivitySelect: (id: string) => void;
  onActivityMove: (id: string, position: { x: number; y: number }, swimlane: string) => void;
  onStartConnection: (fromId: string) => void;
  onCompleteConnection: (toId: string) => void;
  connectionMode: boolean;
  connectionFrom: string | null;
}

function SwimlaneRow({
  lane,
  laneIndex,
  activities,
  isEditMode,
  isEditing,
  editedValue,
  onEditValueChange,
  onEdit,
  onSave,
  onCancelEdit,
  onDelete,
  onActivitySelect,
  onActivityMove,
  onStartConnection,
  onCompleteConnection,
  connectionMode,
  connectionFrom,
}: SwimlaneRowProps) {
  const canvasRef = useRef<HTMLDivElement>(null);

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: 'ACTIVITY_NODE',
      drop: (item: any, monitor) => {
        if (!canvasRef.current) return;

        const offset = monitor.getClientOffset();
        const canvasRect = canvasRef.current.getBoundingClientRect();
        
        if (offset) {
          const x = offset.x - canvasRect.left - 70;
          const y = offset.y - canvasRect.top - 40;
          
          onActivityMove(item.id, { x: Math.max(0, x), y: Math.max(0, y) }, lane);
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
      }),
    }),
    [lane, onActivityMove]
  );

  return (
    <div
      className={cn(
        'grid grid-cols-[200px_1fr] border-b border-slate-200 last:border-b-0',
        laneIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/50',
        isOver && 'bg-blue-50'
      )}
    >
      {/* Lane Label */}
      <div className="p-6 border-r border-slate-200 flex items-center justify-between group">
        {isEditing ? (
          <div className="flex items-center gap-2 w-full">
            <Input
              value={editedValue}
              onChange={(e) => onEditValueChange(e.target.value)}
              className="h-8"
              autoFocus
            />
            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={onSave}>
              <Check className="w-4 h-4 text-green-600" />
            </Button>
            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={onCancelEdit}>
              <X className="w-4 h-4 text-red-600" />
            </Button>
          </div>
        ) : (
          <>
            <div className="font-semibold text-slate-800">{lane}</div>
            {isEditMode && (
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onEdit}>
                  <Edit className="w-3 h-3" />
                </Button>
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onDelete}>
                  <Trash2 className="w-3 h-3 text-red-600" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Activities Canvas */}
      <div
        ref={(node) => {
          canvasRef.current = node;
          drop(node);
        }}
        className={cn('p-6 relative', isEditMode && 'min-h-[140px]')}
        style={{ minHeight: '140px' }}
      >
        <div className="relative h-full">
          {activities.map((activity) => (
            <div
              key={activity.id}
              style={{
                position: 'absolute',
                left: `${activity.position.x}px`,
                top: `${activity.position.y}px`,
              }}
            >
              <DraggableNode
                id={activity.id}
                name={activity.name}
                type={activity.type}
                position={activity.position}
                documentCount={activity.documentCount}
                isEditMode={isEditMode}
                onSelect={() => onActivitySelect(activity.id)}
                onStartConnection={() => {
                  if (connectionMode && connectionFrom !== activity.id) {
                    onCompleteConnection(activity.id);
                  } else {
                    onStartConnection(activity.id);
                  }
                }}
                isConnectionMode={connectionMode}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}