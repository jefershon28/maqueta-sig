import { 
  Edit3, 
  Eye, 
  Plus, 
  RotateCcw,
  Save
} from 'lucide-react';
import { Button } from './ui/button';
import { useProcessMap } from '../../contexts/ProcessMapContext';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Badge } from './ui/badge';

/**
 * FUNCIONALIDAD COMPLETA DE CRUD PARA MACROPROCESOS
 * ==================================================
 * 
 * ✅ CREAR (CREATE):
 *    - Botón "Agregar Proceso" en modo edición
 *    - Diálogo con campos: Nombre y Categoría (Estratégico/Operativo/Apoyo)
 *    - Asignación automática de colores según categoría
 *    - Validación de campos requeridos
 * 
 * ✅ LEER (READ):
 *    - Visualización de procesos en tres niveles
 *    - Contador de procesos por categoría
 *    - Persistencia en localStorage
 * 
 * ✅ ACTUALIZAR (UPDATE):
 *    - Botón de edición (ícono lápiz) en cada proceso
 *    - Diálogo para modificar nombre
 *    - Actualización en tiempo real
 * 
 * ✅ ELIMINAR (DELETE):
 *    - Botón de eliminación (ícono papelera) en cada proceso
 *    - Confirmación antes de eliminar
 *    - Notificación de éxito
 * 
 * 🎨 CARACTERÍSTICAS ADICIONALES:
 *    - Modo Vista/Edición con toggle
 *    - Indicadores visuales en modo edición
 *    - Alertas y ayudas contextuales
 *    - Variaciones de color automáticas por categoría
 *    - Animaciones y transiciones fluidas
 *    - Botón "Restablecer" para valores por defecto
 */

const categoryColors = {
  strategic: ['#1e3a8a', '#1e40af', '#1d4ed8', '#2563eb'],
  operational: ['#059669', '#10b981', '#34d399', '#047857'],
  support: ['#475569', '#64748b', '#94a3b8', '#334155'],
};

const categoryLabels = {
  strategic: 'Estratégico',
  operational: 'Operativo',
  support: 'Apoyo',
};

export function ProcessMapToolbar() {
  const {
    isEditMode,
    setIsEditMode,
    addProcess,
    resetToDefault,
    processes,
  } = useProcessMap();

  const [newProcessName, setNewProcessName] = useState('');
  const [newProcessCategory, setNewProcessCategory] = useState<'strategic' | 'operational' | 'support'>('strategic');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const handleAddProcess = () => {
    if (!newProcessName.trim()) {
      toast.error('El nombre del proceso es requerido');
      return;
    }

    // Determinar el color basado en cuántos procesos de esa categoría ya existen
    const existingOfCategory = processes.filter(p => p.category === newProcessCategory);
    const colorIndex = existingOfCategory.length % categoryColors[newProcessCategory].length;

    const newProcess = {
      id: `${newProcessCategory}-${Date.now()}`,
      name: newProcessName,
      category: newProcessCategory,
      color: categoryColors[newProcessCategory][colorIndex],
    };

    addProcess(newProcess);
    toast.success('Proceso agregado correctamente');
    setNewProcessName('');
    setIsAddDialogOpen(false);
  };

  const handleDialogClose = (open: boolean) => {
    setIsAddDialogOpen(open);
    if (!open) {
      // Resetear campos cuando se cierra el diálogo
      setNewProcessName('');
      setNewProcessCategory('strategic');
    }
  };

  const handleReset = () => {
    if (confirm('¿Estás seguro de restablecer el mapa a los valores por defecto? Se perderán todos los cambios.')) {
      resetToDefault();
      toast.success('Mapa de procesos restablecido');
    }
  };

  const strategicCount = processes.filter(p => p.category === 'strategic').length;
  const operationalCount = processes.filter(p => p.category === 'operational').length;
  const supportCount = processes.filter(p => p.category === 'support').length;

  return (
    <div className="border-b border-border bg-card px-3 py-3 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Mode Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={!isEditMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsEditMode(false)}
            className="gap-2"
          >
            <Eye className="w-4 h-4" />
            Vista
          </Button>
          <Button
            variant={isEditMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsEditMode(true)}
            className="gap-2"
          >
            <Edit3 className="w-4 h-4" />
            Edición
          </Button>
          
          {isEditMode && (
            <Badge variant="secondary" className="ml-2">
              Modo Edición Activo
            </Badge>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {isEditMode && (
            <>
              {/* Add Process */}
              <Dialog open={isAddDialogOpen} onOpenChange={handleDialogClose}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Agregar Proceso
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Agregar Nuevo Proceso</DialogTitle>
                    <DialogDescription>
                      Crea un nuevo proceso en el mapa del Sistema Integrado de Gestión
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="process-name">Nombre del Proceso</Label>
                      <Input
                        id="process-name"
                        value={newProcessName}
                        onChange={(e) => setNewProcessName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddProcess()}
                        placeholder="Ej: Gestión de Innovación"
                        autoFocus
                      />
                    </div>
                    <div>
                      <Label htmlFor="process-category">Categoría</Label>
                      <Select value={newProcessCategory} onValueChange={(v: any) => setNewProcessCategory(v)}>
                        <SelectTrigger id="process-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="strategic">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: categoryColors.strategic[0] }} />
                              Estratégico
                            </div>
                          </SelectItem>
                          <SelectItem value="operational">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: categoryColors.operational[0] }} />
                              Operativo
                            </div>
                          </SelectItem>
                          <SelectItem value="support">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: categoryColors.support[0] }} />
                              Apoyo
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleAddProcess}>Agregar</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Reset */}
              <Button variant="outline" size="sm" className="gap-2 text-red-600 hover:text-red-700" onClick={handleReset}>
                <RotateCcw className="w-4 h-4" />
                Restablecer
              </Button>
            </>
          )}

          {/* Stats */}
          <div className="flex w-full items-center gap-3 text-xs text-muted-foreground sm:ml-2 sm:w-auto sm:text-sm">
            <div className="flex items-center gap-1.5" title="Estratégico">
              <span className="size-2 shrink-0 rounded-full bg-blue-900" />
              <span>{strategicCount}</span>
            </div>
            <div className="flex items-center gap-1.5" title="Operativo">
              <span className="size-2 shrink-0 rounded-full bg-emerald-600" />
              <span>{operationalCount}</span>
            </div>
            <div className="flex items-center gap-1.5" title="Apoyo">
              <span className="size-2 shrink-0 rounded-full bg-slate-600" />
              <span>{supportCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}