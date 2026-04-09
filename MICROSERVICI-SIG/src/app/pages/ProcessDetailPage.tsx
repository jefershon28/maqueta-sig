import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  ArrowLeft,
  ChevronRight,
  FileStack,
  Layers,
  Link2,
  Plus,
  SquareActivity,
  CircleDot,
  GitBranch,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { BPMCanvas } from '../components/BPMCanvas';
import { ActivityManagementModal } from '../components/ActivityManagementModal';
import { processes } from '../../data/mockData';
import { useBPM } from '../../contexts/BPMContext';
import { Skeleton } from '../components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { ScrollArea } from '../components/ui/scroll-area';
import { Badge } from '../components/ui/badge';
import { useDocumentLibrary } from '../../contexts/DocumentLibraryContext';
import { cn } from '../components/ui/utils';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';

export function ProcessDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    processDetail,
    loadProcessDetail,
    scopePath,
    breadcrumb,
    popScope,
    canPopScope,
    addActivityToCurrent,
    addSubprocessToCurrent,
    linkProcessLevelDocument,
    unlinkProcessLevelDocument,
    addConnectionBetween,
    removeConnectionFromCurrent,
  } = useBPM();
  const { documents, getDocument } = useDocumentLibrary();

  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addKind, setAddKind] = useState<'task' | 'event' | 'gateway' | 'subprocess'>('task');
  const [newName, setNewName] = useState('');
  const [newLane, setNewLane] = useState('');
  const [docsOpen, setDocsOpen] = useState(false);
  const [gatewayType, setGatewayType] = useState<'exclusive' | 'parallel' | 'inclusive'>('exclusive');
  const [linkMode, setLinkMode] = useState(false);
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null);

  const process = processes.find((p) => p.id === id);

  useEffect(() => {
    if (id) {
      loadProcessDetail(id);
    }
  }, [id, loadProcessDetail]);

  useEffect(() => {
    setSelectedActivityId(null);
    setLinkMode(false);
    setLinkSourceId(null);
  }, [scopePath]);

  useEffect(() => {
    if (!linkMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLinkMode(false);
        setLinkSourceId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [linkMode]);

  useEffect(() => {
    if (processDetail?.swimlanes?.length && !newLane) {
      setNewLane(processDetail.swimlanes[0]);
    }
  }, [processDetail, newLane]);

  const selectedActivity = useMemo(
    () => processDetail?.activities.find((a) => a.id === selectedActivityId),
    [processDetail, selectedActivityId],
  );

  const levelDocIds = processDetail?.documentIds ?? [];
  const levelDocs = levelDocIds.map((docId) => getDocument(docId)).filter(Boolean);

  const handleBack = () => {
    if (canPopScope) {
      popScope();
      return;
    }
    navigate('/');
  };

  const handleDiagramNodeClick = (activityId: string) => {
    if (linkMode) {
      if (linkSourceId === null) {
        setLinkSourceId(activityId);
        toast.message('Origen seleccionado. Haz clic en el nodo destino.');
        return;
      }
      if (linkSourceId === activityId) {
        setLinkSourceId(null);
        toast.message('Origen deseleccionado. Elige de nuevo el primer nodo.');
        return;
      }
      if (!processDetail) return;
      const dup = processDetail.connections.some(
        (c) => c.from === linkSourceId && c.to === activityId,
      );
      if (dup) {
        toast.info('Ya existe una flecha entre esos nodos.');
        setLinkSourceId(null);
        return;
      }
      addConnectionBetween(linkSourceId, activityId);
      toast.success('Conexión creada');
      setLinkSourceId(null);
      setLinkMode(false);
      return;
    }
    setSelectedActivityId(activityId);
  };

  const handleConnectionClick = (connectionId: string) => {
    if (!processDetail) return;
    const conn = processDetail.connections.find((c) => c.id === connectionId);
    if (!conn) return;
    const fromN = processDetail.activities.find((a) => a.id === conn.from);
    const toN = processDetail.activities.find((a) => a.id === conn.to);
    const label =
      fromN && toN ? `«${fromN.name}» → «${toN.name}»` : connectionId;
    if (window.confirm(`¿Eliminar la conexión ${label}?`)) {
      removeConnectionFromCurrent(connectionId);
      toast.success('Conexión eliminada');
    }
  };

  const submitAdd = () => {
    if (!newName.trim() || !newLane) {
      toast.error('Nombre y carril son obligatorios');
      return;
    }
    if (addKind === 'subprocess') {
      addSubprocessToCurrent(newName.trim(), newLane);
    } else if (addKind === 'gateway') {
      addActivityToCurrent({
        name: newName.trim(),
        swimlane: newLane,
        type: 'gateway',
        gatewayType,
      });
    } else {
      addActivityToCurrent({
        name: newName.trim(),
        swimlane: newLane,
        type: addKind === 'event' ? 'event' : 'task',
      });
    }
    setAddOpen(false);
    setNewName('');
    toast.success('Elemento agregado al diagrama');
  };

  const availableToLink = documents.filter(
    (d) => d.status === 'approved' && !levelDocIds.includes(d.id),
  );

  if (!processDetail) {
    return (
      <div className="flex h-full flex-col gap-4 p-6">
        <Skeleton className="h-12 w-full max-w-md rounded-lg" />
        <Skeleton className="min-h-[240px] flex-1 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-border bg-card px-3 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2 gap-y-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="shrink-0"
            aria-label={canPopScope ? 'Subir un nivel' : 'Volver al mapa'}
          >
            <ArrowLeft className="size-5" />
          </Button>

          <nav className="flex min-w-0 flex-1 items-center gap-1 text-sm text-muted-foreground">
            <Link
              to="/"
              className="shrink-0 truncate font-medium text-foreground hover:underline"
            >
              {process?.name ?? 'Proceso'}
            </Link>
            {breadcrumb.map((crumb) => (
              <span key={crumb.id} className="flex min-w-0 items-center gap-1">
                <ChevronRight className="size-4 shrink-0 opacity-60" />
                <span className="truncate font-medium text-foreground">{crumb.name}</span>
              </span>
            ))}
          </nav>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setDocsOpen(true)}
            >
              <FileStack className="size-4" />
              Docs del nivel
              {levelDocIds.length > 0 && (
                <Badge variant="secondary" className="px-1.5">
                  {levelDocIds.length}
                </Badge>
              )}
            </Button>
            <Button type="button" size="sm" className="gap-1.5" onClick={() => setAddOpen(true)}>
              <Plus className="size-4" />
              Añadir al diagrama
            </Button>
            <Button
              type="button"
              size="sm"
              variant={linkMode ? 'secondary' : 'outline'}
              className="gap-1.5"
              onClick={() => {
                setLinkMode((m) => !m);
                setLinkSourceId(null);
              }}
            >
              <Link2 className="size-4" />
              {linkMode ? 'Cancelar conexión' : 'Conectar nodos'}
            </Button>
          </div>
        </div>
        {linkMode ? (
          <Alert className="mt-3 border-primary/30 bg-primary/5">
            <Link2 className="text-primary" />
            <AlertTitle>Modo conexión (dos clics)</AlertTitle>
            <AlertDescription>
              {linkSourceId === null
                ? '1) Haz clic en el nodo origen (predecesor). 2) Luego en el nodo destino (sucesor). Misma tecla Esc cancela.'
                : 'Origen listo. Haz clic en el nodo destino para crear la flecha. Clic de nuevo en el origen lo deselecciona.'}
            </AlertDescription>
          </Alert>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
            {canPopScope
              ? 'Vista de subproceso embebido — el diagrama muestra el nivel actual de la jerarquía.'
              : 'Diagrama principal del proceso — clic en un subproceso y «Abrir diagrama interno» para anidar niveles (modelo Bizagi/BPMN). Usa «Conectar nodos» para unir dos cajas; clic en una flecha para eliminarla.'}
          </p>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <BPMCanvas
          processDetail={processDetail}
          onActivityClick={handleDiagramNodeClick}
          onConnectionClick={linkMode ? undefined : handleConnectionClick}
          linkMode={linkMode}
          linkSourceId={linkSourceId}
        />
      </div>

      <div className="shrink-0 border-t border-border bg-card px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground sm:text-sm">
          <div className="flex items-center gap-2">
            <div className="size-6 rounded-full border-[3px] border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40" />
            <span>Inicio</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="size-6 rounded-full border-[3px] border-red-500 bg-red-50 dark:bg-red-950/40" />
            <span>Fin</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-5 w-9 rounded-lg border-[3px] border-slate-400 bg-background" />
            <span>Actividad</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="size-5 rotate-45 border-[3px] border-amber-400 bg-amber-50 dark:bg-amber-950/40" />
            <span>Compuerta</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-12 items-center justify-center rounded-lg border-2 border-dashed border-primary/60 bg-primary/5">
              <Layers className="size-3.5 text-primary" />
            </div>
            <span>Subproceso</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="size-3 rounded-full bg-primary" />
            <span>Documentos en nodo</span>
          </div>
          <div className="flex items-center gap-2">
            <Link2 className="size-3.5 text-primary" />
            <span>Conectar nodos: origen → destino; clic en flecha: borrar</span>
          </div>
        </div>
      </div>

      {selectedActivity && (
        <ActivityManagementModal
          isOpen={selectedActivityId !== null}
          onClose={() => setSelectedActivityId(null)}
          activity={selectedActivity}
        />
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Añadir al diagrama actual</DialogTitle>
            <DialogDescription>
              Incorpora una actividad, evento, compuerta o subproceso embebido en el nivel que estás viendo.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Tipo</Label>
              <Select
                value={addKind}
                onValueChange={(v) => setAddKind(v as typeof addKind)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="task">
                    <span className="flex items-center gap-2">
                      <SquareActivity className="size-4" /> Actividad / tarea
                    </span>
                  </SelectItem>
                  <SelectItem value="event">
                    <span className="flex items-center gap-2">
                      <CircleDot className="size-4" /> Evento (inicio/fin según nombre)
                    </span>
                  </SelectItem>
                  <SelectItem value="gateway">
                    <span className="flex items-center gap-2">
                      <GitBranch className="size-4" /> Compuerta
                    </span>
                  </SelectItem>
                  <SelectItem value="subprocess">
                    <span className="flex items-center gap-2">
                      <Layers className="size-4" /> Subproceso embebido
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            {addKind === 'gateway' && (
              <div className="grid gap-2">
                <Label>Tipo de compuerta</Label>
                <Select
                  value={gatewayType}
                  onValueChange={(v) => setGatewayType(v as typeof gatewayType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="exclusive">Exclusiva (XOR)</SelectItem>
                    <SelectItem value="parallel">Paralela (AND)</SelectItem>
                    <SelectItem value="inclusive">Inclusiva (OR)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="el-name">Nombre</Label>
              <Input
                id="el-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={addKind === 'event' ? 'Ej: Inicio, Fin' : 'Nombre del elemento'}
              />
            </div>
            <div className="grid gap-2">
              <Label>Carril (swimlane)</Label>
              <Select value={newLane} onValueChange={setNewLane}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona carril" />
                </SelectTrigger>
                <SelectContent>
                  {processDetail.swimlanes.map((lane) => (
                    <SelectItem key={lane} value={lane}>
                      {lane}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" onClick={submitAdd}>
              Agregar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={docsOpen} onOpenChange={setDocsOpen}>
        <DialogContent className="max-h-[85dvh] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Documentos del nivel actual</DialogTitle>
            <DialogDescription>
              Vinculación al diagrama que estás viendo (proceso o subproceso anidado), distinta de los documentos en cada nodo.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[50dvh] pr-3">
            <div className="space-y-2 py-2">
              {levelDocs.length === 0 ? (
                <p className="text-sm text-muted-foreground">Ningún documento en este nivel.</p>
              ) : (
                levelDocs.map((doc) =>
                  doc ? (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border p-3"
                    >
                      <span className="text-sm font-medium">{doc.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => {
                          unlinkProcessLevelDocument(doc.id);
                          toast.success('Desvinculado del nivel');
                        }}
                      >
                        Quitar
                      </Button>
                    </div>
                  ) : null,
                )
              )}
            </div>
          </ScrollArea>
          <div className="border-t border-border pt-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">Vincular aprobado</p>
            <div className="max-h-36 space-y-1 overflow-y-auto">
              {availableToLink.length === 0 ? (
                <p className="text-xs text-muted-foreground">No hay más documentos aprobados.</p>
              ) : (
                availableToLink.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    className={cn(
                      'flex w-full items-center justify-between rounded-md border border-transparent px-2 py-2 text-left text-sm',
                      'hover:border-border hover:bg-muted/50',
                    )}
                    onClick={() => {
                      linkProcessLevelDocument(doc.id);
                      toast.success('Documento vinculado al nivel');
                    }}
                  >
                    {doc.name}
                    <Badge variant="outline" className="text-[10px]">
                      {doc.type}
                    </Badge>
                  </button>
                ))
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setDocsOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
