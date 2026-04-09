import { useCallback, useState } from 'react';
import { Label } from '../../../../app/components/ui/label';
import { Input } from '../../../../app/components/ui/input';
import { Button } from '../../../../app/components/ui/button';
import { Separator } from '../../../../app/components/ui/separator';
import type { ProcessSubActivity, SubActivityKind, TaskDocumentRef } from '../types';
import { ChevronRight, FileText, FolderTree, Layers, Plus, Trash2 } from 'lucide-react';
import { SigSubflowMiniCanvas, SigSubflowOpenButton } from './SigSubflowMiniCanvas';
import { cn } from '../../../../app/components/ui/utils';

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function patchSubTree(
  list: ProcessSubActivity[],
  id: string,
  patch: Partial<ProcessSubActivity> | ((node: ProcessSubActivity) => ProcessSubActivity),
): ProcessSubActivity[] {
  return list.map((n) => {
    if (n.id === id) {
      return typeof patch === 'function' ? patch(n) : { ...n, ...patch };
    }
    if (n.children?.length) {
      return { ...n, children: patchSubTree(n.children, id, patch) };
    }
    return n;
  });
}

function removeFromTree(list: ProcessSubActivity[], id: string): ProcessSubActivity[] {
  return list
    .filter((n) => n.id !== id)
    .map((n) =>
      n.children?.length ? { ...n, children: removeFromTree(n.children, id) } : n,
    );
}

function addChildToTree(
  list: ProcessSubActivity[],
  parentId: string,
  child: ProcessSubActivity,
): ProcessSubActivity[] {
  return list.map((n) => {
    if (n.id === parentId) {
      return { ...n, children: [...(n.children ?? []), child] };
    }
    if (n.children?.length) {
      return { ...n, children: addChildToTree(n.children, parentId, child) };
    }
    return n;
  });
}

const KIND_LABELS: Record<SubActivityKind, string> = {
  task: 'Tarea',
  document: 'Documento',
  review: 'Revisión',
  subprocess: 'Subproceso',
};

function SubActivityRow({
  node,
  depth,
  processOptions,
  onPatch,
  onRemove,
  onAddChild,
  onOpenProcess,
  disabled,
}: {
  node: ProcessSubActivity;
  depth: number;
  processOptions: { id: string; name: string }[];
  onPatch: (id: string, patch: Partial<ProcessSubActivity>) => void;
  onRemove: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onOpenProcess?: (processId: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="space-y-1">
      <div
        className={cn(
          'flex flex-wrap items-center gap-1 rounded-md border border-border/70 bg-muted/30 py-1 pl-1 pr-0.5',
          depth > 0 && 'border-dashed',
        )}
        style={{ marginLeft: depth * 12 }}
      >
        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
        <Input
          value={node.title}
          onChange={(e) => onPatch(node.id, { title: e.target.value })}
          disabled={disabled}
          className="h-7 min-w-[100px] flex-1 text-[11px]"
          placeholder="Nombre"
        />
        <select
          className="border-input bg-background h-7 max-w-[120px] rounded-md border px-1 text-[11px]"
          value={node.kind}
          disabled={disabled}
          onChange={(e) => {
            const next = e.target.value as SubActivityKind;
            onPatch(node.id, {
              kind: next,
              linkedProcessId: next === 'subprocess' ? node.linkedProcessId : undefined,
            });
          }}
        >
          {(Object.keys(KIND_LABELS) as SubActivityKind[]).map((k) => (
            <option key={k} value={k}>
              {KIND_LABELS[k]}
            </option>
          ))}
        </select>
        {node.kind === 'subprocess' ? (
          <>
            <select
              className="border-input bg-background h-7 min-w-[100px] max-w-[160px] flex-1 rounded-md border px-1 text-[11px]"
              value={node.linkedProcessId ?? ''}
              disabled={disabled}
              onChange={(e) =>
                onPatch(node.id, { linkedProcessId: e.target.value || undefined })
              }
            >
              <option value="">— Elegir proceso —</option>
              {processOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {node.linkedProcessId && onOpenProcess ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-7 shrink-0 px-2 text-[10px]"
                disabled={disabled}
                onClick={() => onOpenProcess(node.linkedProcessId!)}
              >
                Abrir
              </Button>
            ) : null}
          </>
        ) : null}
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7 shrink-0"
          disabled={disabled}
          onClick={() => onAddChild(node.id)}
          title="Subnivel"
        >
          <Plus className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7 shrink-0 text-destructive"
          disabled={disabled}
          onClick={() => onRemove(node.id)}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
      <div
        className="space-y-1 border-l border-border/50 pl-2"
        style={{ marginLeft: depth * 12 + 14 }}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] font-medium text-muted-foreground">Docs del nivel</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 px-1.5 text-[10px]"
            disabled={disabled}
            onClick={() =>
              onPatch(node.id, {
                documents: [
                  ...(node.documents ?? []),
                  { id: newId('doc'), name: 'Documento' },
                ],
              })
            }
          >
            <Plus className="mr-0.5 size-3" />
            Doc
          </Button>
        </div>
        {(node.documents ?? []).length === 0 ? (
          <p className="text-[10px] text-muted-foreground">Sin documentos en este nivel.</p>
        ) : (
          <ul className="space-y-1">
            {(node.documents ?? []).map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center gap-0.5 rounded border border-border/50 bg-background/80 p-1"
              >
                <Input
                  value={d.name}
                  onChange={(e) =>
                    onPatch(node.id, {
                      documents: (node.documents ?? []).map((x) =>
                        x.id === d.id ? { ...x, name: e.target.value } : x,
                      ),
                    })
                  }
                  disabled={disabled}
                  className="h-6 min-w-0 flex-1 text-[10px]"
                  placeholder="Nombre"
                />
                <Input
                  value={d.url ?? ''}
                  onChange={(e) =>
                    onPatch(node.id, {
                      documents: (node.documents ?? []).map((x) =>
                        x.id === d.id ? { ...x, url: e.target.value } : x,
                      ),
                    })
                  }
                  disabled={disabled}
                  className="h-6 w-[100px] text-[10px]"
                  placeholder="URL"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-6 text-destructive"
                  disabled={disabled}
                  onClick={() =>
                    onPatch(node.id, {
                      documents: (node.documents ?? []).filter((x) => x.id !== d.id),
                    })
                  }
                >
                  <Trash2 className="size-3" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {node.children?.map((ch) => (
        <SubActivityRow
          key={ch.id}
          node={ch}
          depth={depth + 1}
          processOptions={processOptions}
          onPatch={onPatch}
          onRemove={onRemove}
          onAddChild={onAddChild}
          onOpenProcess={onOpenProcess}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

export function TaskEnrichmentSection({
  nodeId,
  taskLabel,
  documents,
  subActivities,
  linkedProcessId,
  currentProcessId,
  processCatalog,
  disabled,
  onUpdate,
  onOpenProcess,
  embedded,
}: {
  nodeId: string;
  taskLabel: string;
  documents: TaskDocumentRef[];
  subActivities: ProcessSubActivity[];
  linkedProcessId?: string;
  currentProcessId: string;
  processCatalog: { id: string; name: string }[];
  disabled: boolean;
  onUpdate: (patch: {
    taskDocuments?: TaskDocumentRef[];
    subActivities?: ProcessSubActivity[];
    linkedProcessId?: string;
  }) => void;
  onOpenProcess?: (processId: string) => void;
  /** Si true (p. ej. dentro de pestaña), sin separador superior ni título repetido. */
  embedded?: boolean;
}) {
  const others = processCatalog.filter((p) => p.id !== currentProcessId);
  const [miniOpen, setMiniOpen] = useState(false);

  const addDocument = useCallback(() => {
    onUpdate({
      taskDocuments: [...documents, { id: newId('doc'), name: 'Nuevo documento' }],
    });
  }, [documents, onUpdate]);

  const patchDoc = useCallback(
    (docId: string, partial: Partial<TaskDocumentRef>) => {
      onUpdate({
        taskDocuments: documents.map((d) => (d.id === docId ? { ...d, ...partial } : d)),
      });
    },
    [documents, onUpdate],
  );

  const removeDoc = useCallback(
    (docId: string) => {
      onUpdate({ taskDocuments: documents.filter((d) => d.id !== docId) });
    },
    [documents, onUpdate],
  );

  const patchSub = useCallback(
    (id: string, patch: Partial<ProcessSubActivity>) => {
      const merged =
        patch.kind && patch.kind !== 'subprocess'
          ? { ...patch, linkedProcessId: undefined as string | undefined }
          : patch;
      onUpdate({ subActivities: patchSubTree(subActivities, id, merged) });
    },
    [subActivities, onUpdate],
  );

  const removeSub = useCallback(
    (id: string) => {
      onUpdate({ subActivities: removeFromTree(subActivities, id) });
    },
    [subActivities, onUpdate],
  );

  const addRootSub = useCallback(() => {
    const n: ProcessSubActivity = {
      id: newId('sa'),
      title: 'Subactividad',
      kind: 'task',
    };
    onUpdate({ subActivities: [...subActivities, n] });
  }, [subActivities, onUpdate]);

  const addChild = useCallback(
    (parentId: string) => {
      const n: ProcessSubActivity = {
        id: newId('sa'),
        title: 'Subnivel',
        kind: 'task',
      };
      onUpdate({ subActivities: addChildToTree(subActivities, parentId, n) });
    },
    [subActivities, onUpdate],
  );

  return (
    <>
      {embedded ? null : <Separator />}
      {embedded ? (
        <p className="text-xs text-muted-foreground">
          Documentos (tarea y cada nivel de subactividad), árbol de subactividades y subproceso del
          catálogo. Los cambios se guardan al instante.
        </p>
      ) : (
        <>
          <div className="flex items-center gap-2 text-sm font-medium">
            <Layers className="size-4 text-primary" aria-hidden />
            <span>Contenido SIG (jerárquico)</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Documentos de referencia, subactividades anidadas y vínculo opcional a otro proceso del
            catálogo (subproceso).
          </p>
        </>
      )}

      <div className="grid gap-2">
        <Label htmlFor={`pd-subproc-${nodeId}`}>Subproceso vinculado (opcional)</Label>
        <select
          id={`pd-subproc-${nodeId}`}
          className="border-input bg-input-background ring-offset-background focus-visible:ring-ring/50 focus-visible:border-ring h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
          disabled={disabled}
          value={linkedProcessId ?? ''}
          onChange={(e) => onUpdate({ linkedProcessId: e.target.value || undefined })}
        >
          <option value="">— Ninguno —</option>
          {others.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {linkedProcessId && onOpenProcess ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 w-full text-xs"
            disabled={disabled}
            onClick={() => onOpenProcess(linkedProcessId)}
          >
            Abrir proceso vinculado en el editor
          </Button>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase text-muted-foreground">
            <FileText className="size-3.5" aria-hidden />
            Documentos
          </span>
          <Button type="button" size="sm" variant="outline" className="h-7 text-xs" disabled={disabled} onClick={addDocument}>
            Añadir
          </Button>
        </div>
        {documents.length === 0 ? (
          <p className="text-xs text-muted-foreground">Sin documentos asociados.</p>
        ) : (
          <ul className="space-y-1.5">
            {documents.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-1 rounded border border-border/60 bg-background p-1.5">
                <Input
                  value={d.name}
                  onChange={(e) => patchDoc(d.id, { name: e.target.value })}
                  disabled={disabled}
                  className="h-7 flex-1 text-[11px]"
                  placeholder="Nombre"
                />
                <Input
                  value={d.url ?? ''}
                  onChange={(e) => patchDoc(d.id, { url: e.target.value })}
                  disabled={disabled}
                  className="h-7 min-w-[120px] flex-1 text-[11px]"
                  placeholder="URL / ref. (opcional)"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-7 text-destructive"
                  disabled={disabled}
                  onClick={() => removeDoc(d.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase text-muted-foreground">
            <FolderTree className="size-3.5" aria-hidden />
            Subactividades
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <SigSubflowOpenButton disabled={disabled} onClick={() => setMiniOpen(true)} />
            <Button type="button" size="sm" variant="outline" className="h-7 text-xs" disabled={disabled} onClick={addRootSub}>
              Añadir raíz
            </Button>
          </div>
        </div>
        <SigSubflowMiniCanvas
          open={miniOpen}
          onOpenChange={setMiniOpen}
          taskLabel={taskLabel}
          subActivities={subActivities}
          processCatalog={processCatalog}
        />
        {subActivities.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Sin subactividades. Cada nivel puede tener documentos propios, hijos y subproceso.
          </p>
        ) : (
          <div className="max-h-[280px] space-y-1 overflow-y-auto pr-1">
            {subActivities.map((sa) => (
              <SubActivityRow
                key={sa.id}
                node={sa}
                depth={0}
                processOptions={others}
                onPatch={patchSub}
                onRemove={removeSub}
                onAddChild={addChild}
                onOpenProcess={onOpenProcess}
                disabled={disabled}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
