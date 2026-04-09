import { useState } from 'react';
import { useDrag } from 'react-dnd';
import { motion } from 'motion/react';
import { Settings, FileText, Trash2, Edit, Link as LinkIcon } from 'lucide-react';
import { useProcess } from '../../contexts/ProcessContext';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { cn } from './ui/utils';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from './ui/context-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner';

interface DraggableNodeProps {
  id: string;
  name: string;
  type: 'task' | 'event';
  position: { x: number; y: number };
  documentCount: number;
  isEditMode: boolean;
  onSelect: () => void;
  onStartConnection: () => void;
  isConnectionMode: boolean;
}

export function DraggableNode({
  id,
  name,
  type,
  position,
  documentCount,
  isEditMode,
  onSelect,
  onStartConnection,
  isConnectionMode,
}: DraggableNodeProps) {
  const { deleteActivity, updateActivity } = useProcess();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editedName, setEditedName] = useState(name);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: 'ACTIVITY_NODE',
      item: { id, position },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
      canDrag: isEditMode && !isConnectionMode,
    }),
    [id, position, isEditMode, isConnectionMode]
  );

  const handleDelete = () => {
    if (confirm(`¿Eliminar la actividad "${name}"?`)) {
      deleteActivity(id);
      toast.success('Actividad eliminada');
    }
  };

  const handleEdit = () => {
    if (!editedName.trim()) {
      toast.error('El nombre no puede estar vacío');
      return;
    }
    updateActivity(id, { name: editedName });
    setIsEditDialogOpen(false);
    toast.success('Actividad actualizada');
  };

  const isEvent = type === 'event';
  const hasDocuments = documentCount > 0;

  const nodeContent = (
    <motion.div
      ref={drag as any}
      whileHover={!isEditMode && hasDocuments ? { scale: 1.05, y: -2 } : {}}
      className={cn(
        'relative group',
        isEditMode ? 'cursor-move' : hasDocuments ? 'cursor-pointer' : 'cursor-default',
        isDragging && 'opacity-50',
        isConnectionMode && 'cursor-crosshair'
      )}
      onClick={() => {
        if (isConnectionMode) {
          onStartConnection();
        } else if (!isEditMode && hasDocuments) {
          onSelect();
        }
      }}
    >
      {isEvent ? (
        // Event (Circle)
        <div className={cn(
          'w-16 h-16 rounded-full border-3 border-slate-700 bg-white flex items-center justify-center shadow-md',
          isConnectionMode && 'ring-4 ring-blue-300'
        )}>
          <span className="text-xs font-medium text-slate-700 text-center px-1">
            {name}
          </span>
        </div>
      ) : (
        // Task (Rounded Rectangle)
        <div className="relative">
          <div className={cn(
            'w-40 h-20 rounded-lg border-2 border-slate-300 bg-gradient-to-br from-white to-slate-50 shadow-md group-hover:shadow-lg transition-shadow flex items-center justify-center px-3',
            isConnectionMode && 'ring-4 ring-blue-300'
          )}>
            <Settings className="w-5 h-5 text-slate-500 mr-2 flex-shrink-0" />
            <span className="text-xs font-medium text-slate-800 text-center">
              {name}
            </span>
          </div>

          {/* Document Indicator */}
          {hasDocuments && (
            <Badge className="absolute -top-2 -right-2 bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1 shadow-md">
              <FileText className="w-3 h-3" />
              {documentCount}
            </Badge>
          )}

          {/* Edit Mode Controls */}
          {isEditMode && !isConnectionMode && (
            <div className="absolute -top-2 -left-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <Button
                size="icon"
                variant="secondary"
                className="w-6 h-6 rounded-full shadow-md"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditDialogOpen(true);
                }}
              >
                <Edit className="w-3 h-3" />
              </Button>
              <Button
                size="icon"
                variant="destructive"
                className="w-6 h-6 rounded-full shadow-md"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete();
                }}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );

  return (
    <>
      {isEditMode ? (
        <ContextMenu>
          <ContextMenuTrigger asChild>
            {nodeContent}
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem onClick={() => setIsEditDialogOpen(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </ContextMenuItem>
            <ContextMenuItem onClick={onStartConnection}>
              <LinkIcon className="w-4 h-4 mr-2" />
              Conectar a...
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem onClick={handleDelete} className="text-red-600">
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ) : (
        nodeContent
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Actividad</DialogTitle>
            <DialogDescription>
              Modifica el nombre de la actividad
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="edit-name">Nombre</Label>
            <Input
              id="edit-name"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEdit}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}