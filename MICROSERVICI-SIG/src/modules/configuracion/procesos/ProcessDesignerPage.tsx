import { useMemo } from 'react';
import { Link } from 'react-router';
import { ReactFlowProvider } from '@xyflow/react';
import { ArrowLeft, Copy, Play, Redo2, RotateCcw, Pencil, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useProcessDesigner } from './ProcessDesignerContext';
import { ProcessListSidebar } from './components/ProcessListSidebar';
import { ProcessFlowEditor } from './components/ProcessFlowEditor';
import { ProcessPropertiesPanel } from './components/ProcessPropertiesPanel';
import { FlowStepper } from './components/FlowStepper';
import { buildLinearPath } from './simulationEngine';
import { Button } from '../../../app/components/ui/button';
import { Badge } from '../../../app/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '../../../app/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '../../../app/components/ui/alert';
import { Skeleton } from '../../../app/components/ui/skeleton';
export function ProcessDesignerPage() {
  const {
    loadStatus,
    loadError,
    processes,
    selectedProcessId,
    selectedNodeId,
    selectProcess,
    mode,
    setMode,
    simulation,
    startProcessRun,
    advanceProcessRun,
    resetProcessRun,
  } = useProcessDesigner();

  const selected = useMemo(
    () => processes.find((p) => p.id === selectedProcessId) ?? null,
    [processes, selectedProcessId],
  );

  const selectedNode = useMemo(() => {
    if (!selected || !selectedNodeId) return null;
    return selected.nodes.find((n) => n.id === selectedNodeId) ?? null;
  }, [selected, selectedNodeId]);

  const linearPath = useMemo(() => {
    if (!selected) return [];
    return buildLinearPath(selected.nodes, selected.edges);
  }, [selected]);

  const copyJson = () => {
    if (!selected) return;
    const payload = {
      nodes: selected.nodes.map((n) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: { label: n.data.label, kind: n.data.kind, form: n.data.form },
      })),
      edges: selected.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
      })),
    };
    void navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    toast.success('JSON copiado al portapapeles');
  };

  const onStart = () => {
    setMode('simulate');
    const { error } = startProcessRun();
    if (error) {
      toast.error(error);
      return;
    }
    toast.message('Simulación iniciada — avanza con «Siguiente paso».');
  };

  const onAdvance = () => {
    const { error, message } = advanceProcessRun();
    if (error) {
      toast.error(error);
      return;
    }
    if (message) toast.info(message);
  };

  if (loadStatus === 'loading') {
    return (
      <div className="flex h-full min-h-[480px] flex-col gap-4 p-4 md:p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid flex-1 gap-4 lg:grid-cols-[minmax(200px,260px)_1fr_minmax(240px,300px)]">
          <Skeleton className="min-h-[320px] rounded-xl" />
          <Skeleton className="min-h-[320px] rounded-xl" />
          <Skeleton className="min-h-[320px] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-border bg-card/80 px-3 py-3 backdrop-blur-sm sm:px-5">
        <div className="flex flex-wrap items-center gap-2 gap-y-2">
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground" asChild>
            <Link to="/settings">
              <ArrowLeft className="size-4" />
              Configuración
            </Link>
          </Button>
          <span className="hidden text-muted-foreground sm:inline">/</span>
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Sparkles className="size-4 text-primary" aria-hidden />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold sm:text-lg">Process Designer Service</h1>
              <p className="text-xs text-muted-foreground sm:text-sm">Modelado y simulación tipo Bizagi (mock)</p>
            </div>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Tabs value={mode} onValueChange={(v) => setMode(v as 'design' | 'simulate')}>
              <TabsList className="h-9">
                <TabsTrigger value="design" className="gap-1 text-xs sm:text-sm">
                  <Pencil className="size-3.5" />
                  Diseño
                </TabsTrigger>
                <TabsTrigger value="simulate" className="gap-1 text-xs sm:text-sm">
                  <Play className="size-3.5" />
                  Simular
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={copyJson} disabled={!selected}>
              <Copy className="size-3.5" />
              JSON
            </Button>
          </div>
        </div>

        {loadError ? (
          <Alert variant="destructive" className="mt-3">
            <AlertTitle>Error de carga</AlertTitle>
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
        ) : null}

        {mode === 'simulate' ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/40 p-2">
            <Badge variant={simulation.runStatus === 'running' ? 'default' : 'secondary'} className="font-normal">
              Estado: {simulation.runStatus === 'idle' ? 'sin iniciar' : simulation.runStatus === 'running' ? 'en curso' : 'finalizado'}
            </Badge>
            <Button type="button" size="sm" variant="default" className="gap-1.5" onClick={onStart}>
              <Play className="size-3.5" />
              Iniciar proceso
            </Button>
            <Button type="button" size="sm" variant="secondary" className="gap-1.5" onClick={onAdvance}>
              <Redo2 className="size-3.5" />
              Avanzar
            </Button>
            <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={resetProcessRun}>
              <RotateCcw className="size-3.5" />
              Reiniciar simulación
            </Button>
            <p className="w-full text-[11px] text-muted-foreground sm:w-auto sm:pl-2">
              Verde = completado · Amarillo = actual · Gris = pendiente
            </p>
          </div>
        ) : null}

        {selected && mode === 'design' ? (
          <p className="mt-2 rounded-lg border border-dashed border-primary/20 bg-primary/5 px-3 py-2 text-xs text-muted-foreground lg:text-sm">
            <span className="font-medium text-foreground">Nombre de una tarea (o cualquier nodo):</span> haz clic en el nodo en el lienzo → en el{' '}
            <span className="font-medium text-foreground">panel de propiedades</span> edita{' '}
            <span className="font-medium text-foreground">Etiqueta</span> y pulsa{' '}
            <span className="font-medium text-foreground">Guardar propiedades y formulario</span>.
            <span className="mt-1 block lg:hidden">En pantallas estrechas ese panel aparece debajo del diagrama; desplázate hacia abajo.</span>
          </p>
        ) : null}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(200px,260px)_1fr_minmax(260px,320px)]">
        <ProcessListSidebar />

        <div className="flex min-h-0 min-w-0 flex-col border-b border-border bg-muted/20 lg:border-b-0 lg:border-r">
          {!selected ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
              <div className="rounded-2xl border border-dashed border-border bg-card px-8 py-10 shadow-sm transition-shadow hover:shadow-md">
                <p className="text-sm font-medium">Ningún proceso seleccionado</p>
                <p className="mt-2 max-w-sm text-xs text-muted-foreground">
                  Crea uno nuevo con el botón + o elige un proceso en la lista para abrir el editor visual.
                </p>
                <Button type="button" className="mt-4" variant="secondary" onClick={() => processes[0] && selectProcess(processes[0].id)}>
                  Abrir el primero de la lista
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col p-2 sm:p-3">
              <ReactFlowProvider>
                <ProcessFlowEditor />
              </ReactFlowProvider>
            </div>
          )}
        </div>

        <div className="flex min-h-0 flex-col overflow-hidden bg-card">
          {mode === 'simulate' && selected ? (
            <div className="shrink-0 border-b border-border p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Recorrido (stepper)</h3>
              <div className="mt-3">
                <FlowStepper
                  path={linearPath}
                  nodeStatuses={simulation.nodeStatuses}
                  currentStepId={simulation.currentStepId}
                />
              </div>
            </div>
          ) : null}
          <div className="min-h-0 flex-1 border-t border-border lg:border-t-0">
            <ProcessPropertiesPanel selectedNode={selectedNode} />
          </div>
        </div>
      </div>
    </div>
  );
}
