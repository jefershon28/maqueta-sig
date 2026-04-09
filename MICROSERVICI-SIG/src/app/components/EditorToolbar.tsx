import { useState } from 'react';
import {
  Eye,
  Edit3,
  Download,
  Upload,
  Plus,
  RotateCcw,
  Circle,
  Square
} from 'lucide-react';
import { Button } from './ui/button';
import { useProcess } from '../../contexts/ProcessContext';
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
import { Separator } from './ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Badge } from './ui/badge';

export function EditorToolbar() {
  const {
    isEditMode,
    setIsEditMode,
    addActivity,
    addSwimlane,
    exportDiagram,
    importDiagram,
    resetToDefault,
    swimlanes,
    activities,
  } = useProcess();

  const [newActivityName, setNewActivityName] = useState('');
  const [newActivityType, setNewActivityType] = useState<'task' | 'event'>('task');
  const [newActivitySwimlane, setNewActivitySwimlane] = useState(swimlanes[0] || '');
  const [newSwimlane, setNewSwimlane] = useState('');
  const [importData, setImportData] = useState('');
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [isAddSwimlaneOpen, setIsAddSwimlaneOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const handleExport = () => {
    const data = exportDiagram();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagrama-sig-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Diagrama exportado correctamente');
  };

  const handleImport = () => {
    try {
      importDiagram(importData);
      toast.success('Diagrama importado correctamente');
      setIsImportOpen(false);
      setImportData('');
    } catch (error) {
      toast.error('Error al importar: formato inválido');
    }
  };

  const handleAddActivity = () => {
    if (!newActivityName.trim()) {
      toast.error('El nombre de la actividad es requerido');
      return;
    }

    const newActivity = {
      id: `act-${Date.now()}`,
      name: newActivityName,
      type: newActivityType,
      swimlane: newActivitySwimlane,
      position: { x: 100, y: 50 },
      documentCount: 0,
      documents: [],
    };

    addActivity(newActivity);
    toast.success('Actividad agregada correctamente');
    setNewActivityName('');
    setIsAddActivityOpen(false);
  };

  const handleAddSwimlane = () => {
    if (!newSwimlane.trim()) {
      toast.error('El nombre del swimlane es requerido');
      return;
    }

    if (swimlanes.includes(newSwimlane)) {
      toast.error('Ya existe un swimlane con ese nombre');
      return;
    }

    addSwimlane(newSwimlane);
    toast.success('Swimlane agregado correctamente');
    setNewSwimlane('');
    setIsAddSwimlaneOpen(false);
  };

  const handleReset = () => {
    if (confirm('¿Estás seguro de restablecer el diagrama a los valores por defecto? Se perderán todos los cambios.')) {
      resetToDefault();
      toast.success('Diagrama restablecido');
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Mode Toggle */}
        <div className="flex items-center gap-2">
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
        <div className="flex items-center gap-2">
          {isEditMode && (
            <>
              {/* Add Activity */}
              <Dialog open={isAddActivityOpen} onOpenChange={setIsAddActivityOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Actividad
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Agregar Nueva Actividad</DialogTitle>
                    <DialogDescription>
                      Crea una nueva actividad en el diagrama de procesos
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="activity-name">Nombre de la Actividad</Label>
                      <Input
                        id="activity-name"
                        value={newActivityName}
                        onChange={(e) => setNewActivityName(e.target.value)}
                        placeholder="Ej: Revisión de Calidad"
                      />
                    </div>
                    <div>
                      <Label htmlFor="activity-type">Tipo</Label>
                      <Select value={newActivityType} onValueChange={(v: any) => setNewActivityType(v)}>
                        <SelectTrigger id="activity-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="task">
                            <div className="flex items-center gap-2">
                              <Square className="w-4 h-4" />
                              Tarea
                            </div>
                          </SelectItem>
                          <SelectItem value="event">
                            <div className="flex items-center gap-2">
                              <Circle className="w-4 h-4" />
                              Evento
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="activity-swimlane">Swimlane</Label>
                      <Select value={newActivitySwimlane} onValueChange={setNewActivitySwimlane}>
                        <SelectTrigger id="activity-swimlane">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {swimlanes.map((lane) => (
                            <SelectItem key={lane} value={lane}>
                              {lane}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddActivityOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleAddActivity}>Agregar</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Add Swimlane */}
              <Dialog open={isAddSwimlaneOpen} onOpenChange={setIsAddSwimlaneOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Swimlane
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Agregar Nuevo Swimlane</DialogTitle>
                    <DialogDescription>
                      Crea un nuevo carril (departamento) en el diagrama
                    </DialogDescription>
                  </DialogHeader>
                  <div className="py-4">
                    <Label htmlFor="swimlane-name">Nombre del Swimlane</Label>
                    <Input
                      id="swimlane-name"
                      value={newSwimlane}
                      onChange={(e) => setNewSwimlane(e.target.value)}
                      placeholder="Ej: Control de Calidad"
                    />
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddSwimlaneOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleAddSwimlane}>Agregar</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Separator orientation="vertical" className="h-6" />
            </>
          )}

          {/* Export */}
          <Button variant="outline" size="sm" className="gap-2" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Exportar
          </Button>

          {/* Import */}
          <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Upload className="w-4 h-4" />
                Importar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Importar Diagrama</DialogTitle>
                <DialogDescription>
                  Pega el JSON exportado previamente
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <Label htmlFor="import-data">Datos JSON</Label>
                <textarea
                  id="import-data"
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  className="w-full h-48 p-3 border rounded-md font-mono text-sm"
                  placeholder='{"activities": [...], "swimlanes": [...], "connections": [...]}'
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsImportOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleImport}>Importar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Reset */}
          {isEditMode && (
            <Button variant="outline" size="sm" className="gap-2 text-red-600 hover:text-red-700" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" />
              Restablecer
            </Button>
          )}

          {/* Stats */}
          <div className="ml-2 text-sm text-slate-600 flex items-center gap-3">
            <span>{activities.length} actividades</span>
            <span>•</span>
            <span>{swimlanes.length} swimlanes</span>
          </div>
        </div>
      </div>
    </div>
  );
}