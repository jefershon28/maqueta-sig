import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { ScrollArea } from '../../../../app/components/ui/scroll-area';
import { Label } from '../../../../app/components/ui/label';
import { Input } from '../../../../app/components/ui/input';
import { Textarea } from '../../../../app/components/ui/textarea';
import { Button } from '../../../../app/components/ui/button';
import { Separator } from '../../../../app/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../app/components/ui/tabs';
import { useProcessDesigner } from '../ProcessDesignerContext';
import type { DesignerNode } from '../types';
import { FileJson, MousePointerClick } from 'lucide-react';
import { toast } from 'sonner';
import { TaskEnrichmentSection } from './TaskEnrichmentSection';

type FormShape = Record<string, string | number>;

export function ProcessPropertiesPanel({ selectedNode }: { selectedNode: DesignerNode | null }) {
  const {
    patchNodeData,
    formDataByNodeId,
    saveNodeFormData,
    mode,
    selectedProcess,
    processes,
    selectProcess,
  } = useProcessDesigner();

  const defaults = useMemo(() => {
    const d: FormShape = { label: '' };
    if (!selectedNode) return d;
    d.label = selectedNode.data.label;
    d.laneId = selectedNode.data.laneId ?? '';
    const fields = selectedNode.data.form?.fields ?? [];
    for (const f of fields) {
      const stored = formDataByNodeId[selectedNode.id]?.[f.id];
      if (stored !== undefined) d[f.id] = stored;
      else d[f.id] = f.type === 'number' ? 0 : '';
    }
    return d;
  }, [selectedNode, formDataByNodeId]);

  const { register, handleSubmit, reset } = useForm<FormShape>({ defaultValues: defaults });

  useEffect(() => {
    reset(defaults);
  }, [defaults, reset, selectedNode?.id]);

  if (!selectedNode) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
          <MousePointerClick className="size-7 text-muted-foreground" aria-hidden />
        </div>
        <div>
          <p className="text-sm font-medium">Sin nodo seleccionado</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Haz clic en un elemento del diagrama para ver propiedades y formulario de la etapa.
          </p>
        </div>
      </div>
    );
  }

  const stepTitle = selectedNode.data.form?.step ?? 'Etapa';
  const fields = selectedNode.data.form?.fields ?? [];

  const onSave = (values: FormShape) => {
    const label = String(values.label ?? '').trim() || selectedNode.data.label;
    const laneIdValue = values.laneId ? String(values.laneId) : undefined;
    patchNodeData(selectedNode.id, { label, laneId: laneIdValue });
    const payload: Record<string, string | number> = {};
    for (const f of fields) {
      const v = values[f.id];
      if (v === undefined || v === '') continue;
      if (f.type === 'number') {
        const n = typeof v === 'number' ? v : Number(v);
        payload[f.id] = Number.isFinite(n) ? n : 0;
      } else {
        payload[f.id] = String(v);
      }
    }
    saveNodeFormData(selectedNode.id, payload);
    toast.success('Propiedades y formulario guardados en memoria');
  };

  const designOnly = mode === 'design';
  const isTask = selectedNode.data.kind === 'task';

  const generalForm = (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="pd-label">Etiqueta</Label>
        <Input id="pd-label" disabled={!designOnly} {...register('label')} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="pd-lane">Lane</Label>
        <select
          id="pd-lane"
          className="border-input bg-input-background ring-offset-background focus-visible:ring-ring/50 focus-visible:border-ring h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
          {...register('laneId')}
        >
          {(selectedProcess?.lanes ?? []).map((lane) => (
            <option key={lane.id} value={lane.id}>
              {lane.name}
            </option>
          ))}
        </select>
      </div>

      {fields.length > 0 ? (
        <>
          <Separator />
          <div className="flex items-center gap-2 text-sm font-medium">
            <FileJson className="size-4 text-primary" aria-hidden />
            <span>Formulario — {stepTitle}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Campos dinámicos (React Hook Form). Los valores se guardan en memoria local del mock.
          </p>
          {fields.map((f) => (
            <div key={f.id} className="grid gap-2">
              <Label htmlFor={`pd-f-${f.id}`}>{f.label}</Label>
              {f.type === 'textarea' ? (
                <Textarea id={`pd-f-${f.id}`} rows={3} {...register(f.id)} />
              ) : f.type === 'select' ? (
                <select
                  id={`pd-f-${f.id}`}
                  className="border-input bg-input-background ring-offset-background focus-visible:ring-ring/50 focus-visible:border-ring h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
                  {...register(f.id)}
                >
                  <option value="">Selecciona una opción</option>
                  {(f.options ?? []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id={`pd-f-${f.id}`}
                  type={f.type === 'number' ? 'number' : 'text'}
                  step={f.type === 'number' ? 'any' : undefined}
                  {...register(f.id)}
                />
              )}
            </div>
          ))}
        </>
      ) : (
        <p className="text-xs text-muted-foreground">
          Este nodo no define formulario de etapa en esta plantilla.
        </p>
      )}

      <Button type="submit" className="w-full" variant="secondary">
        Guardar propiedades y formulario
      </Button>
    </form>
  );

  return (
    <ScrollArea className="h-full">
      <div className="space-y-4 p-4">
        <div>
          <h3 className="text-sm font-semibold">Propiedades</h3>
          <p className="text-xs text-muted-foreground">Nodo: {selectedNode.id}</p>
        </div>

        {isTask ? (
          <Tabs defaultValue="general" className="w-full gap-3">
            <TabsList className="grid h-auto w-full grid-cols-2 p-1">
              <TabsTrigger value="general" className="text-xs sm:text-sm">
                General
              </TabsTrigger>
              <TabsTrigger value="sig" className="text-xs sm:text-sm">
                Contenido SIG
              </TabsTrigger>
            </TabsList>
            <TabsContent value="general" className="mt-0 space-y-0">
              {generalForm}
            </TabsContent>
            <TabsContent value="sig" className="mt-0 space-y-0">
              <TaskEnrichmentSection
                embedded
                nodeId={selectedNode.id}
                taskLabel={selectedNode.data.label}
                documents={selectedNode.data.taskDocuments ?? []}
                subActivities={selectedNode.data.subActivities ?? []}
                linkedProcessId={selectedNode.data.linkedProcessId}
                currentProcessId={selectedProcess?.id ?? ''}
                processCatalog={processes.map((p) => ({ id: p.id, name: p.name }))}
                disabled={!designOnly}
                onUpdate={(patch) => patchNodeData(selectedNode.id, patch)}
                onOpenProcess={(id) => selectProcess(id)}
              />
            </TabsContent>
          </Tabs>
        ) : (
          generalForm
        )}
      </div>
    </ScrollArea>
  );
}
