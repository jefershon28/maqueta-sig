import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { Edit, Trash2, AlertCircle } from 'lucide-react';
import { useProcessMap } from '../../contexts/ProcessMapContext';
import { Button } from './ui/button';
import { cn } from './ui/utils';
import { toast } from 'sonner';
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
import { useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from './ui/alert';

export function ProcessMap() {
  const navigate = useNavigate();
  const { processes, isEditMode, deleteProcess, updateProcess } = useProcessMap();
  
  const [editingProcess, setEditingProcess] = useState<string | null>(null);
  const [editedName, setEditedName] = useState('');
  
  const strategicProcesses = processes.filter(p => p.category === 'strategic');
  const operationalProcesses = processes.filter(p => p.category === 'operational');
  const supportProcesses = processes.filter(p => p.category === 'support');

  const handleProcessClick = (processId: string) => {
    if (!isEditMode) {
      navigate(`/process/${processId}`);
    }
  };

  const handleDeleteProcess = (e: React.MouseEvent, processId: string, processName: string) => {
    e.stopPropagation();
    if (confirm(`¿Eliminar el proceso "${processName}"?`)) {
      deleteProcess(processId);
      toast.success('Proceso eliminado');
    }
  };

  const handleEditProcess = (e: React.MouseEvent, processId: string, processName: string) => {
    e.stopPropagation();
    setEditingProcess(processId);
    setEditedName(processName);
  };

  const handleSaveEdit = () => {
    if (!editedName.trim()) {
      toast.error('El nombre no puede estar vacío');
      return;
    }
    if (editingProcess) {
      updateProcess(editingProcess, { name: editedName });
      toast.success('Proceso actualizado');
      setEditingProcess(null);
    }
  };

  return (
    <div className="w-full h-full flex flex-col p-8 bg-slate-50">
      <div className="max-w-7xl mx-auto w-full">
        {/* Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-slate-900 mb-2">Mapa de Procesos</h2>
          <p className="text-slate-600">Vista general de los procesos del Sistema Integrado de Gestión</p>
        </div>

        {/* Edit Mode Alert */}
        {isEditMode && (
          <Alert className="mb-6 border-blue-200 bg-blue-50">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-900">Modo Edición Activo</AlertTitle>
            <AlertDescription className="text-blue-700">
              Pasa el cursor sobre los procesos para editar o eliminar. Los procesos no se pueden abrir en este modo.
            </AlertDescription>
          </Alert>
        )}

        {/* Process Map Container */}
        <div className={cn(
          "bg-white rounded-xl shadow-sm border p-8 space-y-8 transition-all",
          isEditMode ? "border-blue-400 border-2" : "border-slate-200"
        )}>
          {/* Strategic Processes */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="inline-block px-3 py-1 bg-blue-100 text-blue-900 rounded-md text-sm font-medium">
                Procesos Estratégicos
              </div>
              {isEditMode && (
                <span className="text-xs text-slate-500">
                  {strategicProcesses.length} proceso{strategicProcesses.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            {strategicProcesses.length === 0 && isEditMode ? (
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center text-slate-500">
                <p className="text-sm">No hay procesos estratégicos. Haz clic en "Agregar Proceso" para crear uno.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {strategicProcesses.map((process) => (
                  <ProcessCard
                    key={process.id}
                    process={process}
                    isEditMode={isEditMode}
                    onClick={() => handleProcessClick(process.id)}
                    onEdit={(e) => handleEditProcess(e, process.id, process.name)}
                    onDelete={(e) => handleDeleteProcess(e, process.id, process.name)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Operational Processes (Arrow Shape) */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="inline-block px-3 py-1 bg-emerald-100 text-emerald-900 rounded-md text-sm font-medium">
                Procesos Operativos (Cadena de Valor)
              </div>
              {isEditMode && (
                <span className="text-xs text-slate-500">
                  {operationalProcesses.length} proceso{operationalProcesses.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            {operationalProcesses.length === 0 && isEditMode ? (
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center text-slate-500">
                <p className="text-sm">No hay procesos operativos. Haz clic en "Agregar Proceso" para crear uno.</p>
              </div>
            ) : (
              <div className="relative flex items-center justify-center gap-3 flex-wrap">
                {operationalProcesses.map((process, index) => (
                  <motion.div
                    key={process.id}
                    whileHover={{ scale: isEditMode ? 1 : 1.05, y: isEditMode ? 0 : -4 }}
                    className={cn('relative group', isEditMode ? 'cursor-default' : 'cursor-pointer')}
                    onClick={() => handleProcessClick(process.id)}
                  >
                    {/* Arrow-shaped box */}
                    <div className="relative h-24 w-48 flex items-center justify-center">
                      <svg
                        viewBox="0 0 200 100"
                        className="absolute inset-0 w-full h-full drop-shadow-md group-hover:drop-shadow-lg transition-all"
                      >
                        <defs>
                          <linearGradient id={`gradient-${process.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" style={{ stopColor: process.color, stopOpacity: 1 }} />
                            <stop offset="100%" style={{ stopColor: process.color, stopOpacity: 0.8 }} />
                          </linearGradient>
                        </defs>
                        <path
                          d="M 0 20 L 140 20 L 180 50 L 140 80 L 0 80 L 40 50 Z"
                          fill={`url(#gradient-${process.id})`}
                          stroke="#fff"
                          strokeWidth="2"
                        />
                      </svg>
                      <span className="relative z-10 text-white font-semibold text-center px-8 text-sm">
                        {process.name}
                      </span>

                      {/* Edit Mode Controls */}
                      {isEditMode && (
                        <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-20">
                          <Button
                            size="icon"
                            variant="secondary"
                            className="w-7 h-7 rounded-full shadow-md"
                            onClick={(e) => handleEditProcess(e, process.id, process.name)}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            className="w-7 h-7 rounded-full shadow-md"
                            onClick={(e) => handleDeleteProcess(e, process.id, process.name)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Support Processes */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="inline-block px-3 py-1 bg-slate-100 text-slate-900 rounded-md text-sm font-medium">
                Procesos de Apoyo
              </div>
              {isEditMode && (
                <span className="text-xs text-slate-500">
                  {supportProcesses.length} proceso{supportProcesses.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            {supportProcesses.length === 0 && isEditMode ? (
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center text-slate-500">
                <p className="text-sm">No hay procesos de apoyo. Haz clic en "Agregar Proceso" para crear uno.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {supportProcesses.map((process) => (
                  <ProcessCard
                    key={process.id}
                    process={process}
                    isEditMode={isEditMode}
                    onClick={() => handleProcessClick(process.id)}
                    onEdit={(e) => handleEditProcess(e, process.id, process.name)}
                    onDelete={(e) => handleDeleteProcess(e, process.id, process.name)}
                    isSupport
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingProcess} onOpenChange={(open) => !open && setEditingProcess(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Proceso</DialogTitle>
            <DialogDescription>
              Modifica el nombre del proceso
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="edit-name">Nombre</Label>
            <Input
              id="edit-name"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingProcess(null)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveEdit}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface ProcessCardProps {
  process: any;
  isEditMode: boolean;
  onClick: () => void;
  onEdit: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  isSupport?: boolean;
}

function ProcessCard({ process, isEditMode, onClick, onEdit, onDelete, isSupport }: ProcessCardProps) {
  return (
    <motion.div
      whileHover={{ scale: isEditMode ? 1 : 1.02, y: isEditMode ? 0 : -2 }}
      className={cn(
        'p-6 rounded-lg border-2 shadow-md hover:shadow-lg transition-all relative group',
        isEditMode ? 'cursor-default' : 'cursor-pointer',
        isEditMode && 'ring-2 ring-blue-200 ring-opacity-50'
      )}
      style={{
        background: isSupport 
          ? 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
          : `linear-gradient(135deg, ${process.color} 0%, ${process.color}dd 100%)`,
        borderColor: isEditMode ? '#60a5fa' : '#cbd5e1',
      }}
      onClick={onClick}
    >
      <h3 className={cn(
        "font-semibold text-center",
        isSupport ? "text-slate-900" : "text-white"
      )}>
        {process.name}
      </h3>

      {/* Edit Mode Controls */}
      {isEditMode && (
        <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
          <Button
            size="icon"
            variant="secondary"
            className="w-7 h-7 rounded-full shadow-md bg-white hover:bg-slate-100"
            onClick={onEdit}
          >
            <Edit className="w-3 h-3" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            className="w-7 h-7 rounded-full shadow-md"
            onClick={onDelete}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      )}
      
      {/* Edit Mode Indicator */}
      {isEditMode && (
        <div className="absolute inset-0 border-2 border-dashed border-blue-300 rounded-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
    </motion.div>
  );
}