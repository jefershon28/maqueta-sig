import { useState } from 'react';
import { Plus, Workflow, Trash2, Pencil } from 'lucide-react';
import { useProcessDesigner } from '../ProcessDesignerContext';
import { Button } from '../../../../app/components/ui/button';
import { ScrollArea } from '../../../../app/components/ui/scroll-area';
import { cn } from '../../../../app/components/ui/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../../app/components/ui/dialog';
import { Input } from '../../../../app/components/ui/input';
import { Label } from '../../../../app/components/ui/label';

export function ProcessListSidebar() {
  const {
    processes,
    selectedProcessId,
    selectProcess,
    createProcess,
    deleteProcess,
    renameProcess,
  } = useProcessDesigner();

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [renameTarget, setRenameTarget] = useState<string | null>(null);
  const [renameName, setRenameName] = useState('');
  const [renameDesc, setRenameDesc] = useState('');

  const submitCreate = () => {
    if (!newName.trim()) return;
    createProcess(newName.trim(), newDesc.trim() || undefined);
    setCreateOpen(false);
    setNewName('');
    setNewDesc('');
  };

  const openRename = (id: string) => {
    const p = processes.find((x) => x.id === id);
    if (!p) return;
    setRenameTarget(id);
    setRenameName(p.name);
    setRenameDesc(p.description ?? '');
  };

  const submitRename = () => {
    if (!renameTarget || !renameName.trim()) return;
    renameProcess(renameTarget, renameName.trim(), renameDesc.trim() || undefined);
    setRenameTarget(null);
  };

  return (
    <div className="flex h-full min-h-0 flex-col border-r border-border bg-card">
      <div className="shrink-0 border-b border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Workflow className="size-4 text-primary" aria-hidden />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold">Procesos</h2>
              <p className="text-[11px] text-muted-foreground">Process Designer</p>
            </div>
          </div>
          <Button type="button" size="icon" variant="default" className="size-8 shrink-0" onClick={() => setCreateOpen(true)} aria-label="Nuevo proceso">
            <Plus className="size-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-1 p-2">
          {processes.map((p) => {
            const active = p.id === selectedProcessId;
            return (
              <div
                key={p.id}
                className={cn(
                  'group rounded-lg border border-transparent transition-colors',
                  active && 'border-primary/30 bg-primary/5',
                )}
              >
                <button
                  type="button"
                  onClick={() => selectProcess(p.id)}
                  className={cn(
                    'flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-muted/80',
                    active && 'hover:bg-primary/10',
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{p.name}</span>
                    {p.description ? (
                      <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{p.description}</span>
                    ) : null}
                  </span>
                </button>
                <div className="flex gap-0.5 px-1 pb-1.5 opacity-80 group-hover:opacity-100">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 text-muted-foreground"
                    aria-label="Renombrar"
                    onClick={(e) => {
                      e.stopPropagation();
                      openRename(p.id);
                    }}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 text-destructive hover:text-destructive"
                    aria-label="Eliminar proceso"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`¿Eliminar el proceso «${p.name}»?`)) {
                        deleteProcess(p.id);
                      }
                    }}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nuevo proceso</DialogTitle>
            <DialogDescription>Define un nombre y opcionalmente una descripción.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="grid gap-2">
              <Label htmlFor="pd-new-name">Nombre</Label>
              <Input id="pd-new-name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Ej. Alta de proveedor" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pd-new-desc">Descripción (opcional)</Label>
              <Input id="pd-new-desc" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" onClick={submitCreate} disabled={!newName.trim()}>
              Crear
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={renameTarget !== null} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar proceso</DialogTitle>
            <DialogDescription>Actualiza nombre y descripción.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="grid gap-2">
              <Label htmlFor="pd-rn">Nombre</Label>
              <Input id="pd-rn" value={renameName} onChange={(e) => setRenameName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pd-rd">Descripción</Label>
              <Input id="pd-rd" value={renameDesc} onChange={(e) => setRenameDesc(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRenameTarget(null)}>
              Cancelar
            </Button>
            <Button type="button" onClick={submitRename} disabled={!renameName.trim()}>
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
