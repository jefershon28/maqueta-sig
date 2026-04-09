import { useState } from 'react';
import { useNavigate } from 'react-router';
import { X, Plus, Edit, Trash2, FileText, ListTodo, Link2, Layers, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';
import { Activity, Document, SubActivity, processes as mapProcesses } from '../../data/mockData';
import { useBPM } from '../../contexts/BPMContext';
import { useDocumentLibrary } from '../../contexts/DocumentLibraryContext';
import { toast } from 'sonner';
import { cn } from './ui/utils';

interface ActivityManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: Activity;
}

const typeColors: Record<Document['type'], string> = {
  PC: 'bg-red-100 text-red-800 border-red-200',
  PRO: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  FO: 'bg-green-100 text-green-800 border-green-200',
};

const typeLabels: Record<Document['type'], string> = {
  PC: 'Política',
  PRO: 'Procedimiento',
  FO: 'Formato',
};

export function ActivityManagementModal({ isOpen, onClose, activity }: ActivityManagementModalProps) {
  const navigate = useNavigate();
  const {
    linkDocument,
    unlinkDocument,
    addSubActivity,
    updateSubActivity,
    deleteSubActivity,
    pushScope,
    setSubprocessReusableRef,
    removeActivityFromCurrent,
  } = useBPM();
  const { documents, getDocument, addDocument: addToLibrary, updateDocument: updateInLibrary } = useDocumentLibrary();
  
  const [isAddDocOpen, setIsAddDocOpen] = useState(false);
  const [isLinkDocOpen, setIsLinkDocOpen] = useState(false);
  const [isAddSubActOpen, setIsAddSubActOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  const [editingSub, setEditingSub] = useState<SubActivity | null>(null);

  // Form states
  const [docForm, setDocForm] = useState({
    name: '',
    type: 'PRO' as Document['type'],
    status: 'pending' as Document['status'],
    version: 'v1.0',
  });

  const [subActForm, setSubActForm] = useState({
    name: '',
    description: '',
    responsible: '',
  });

  // Get linked documents
  const linkedDocuments = activity.documentIds.map(id => getDocument(id)).filter(Boolean) as Document[];

  // Get available documents to link (approved and not already linked)
  const availableDocuments = documents.filter(
    doc => doc.status === 'approved' && !activity.documentIds.includes(doc.id)
  );

  const isGateway = activity.type === 'gateway';
  const isEvent = activity.type === 'event';
  const isSubprocess = activity.type === 'subprocess';
  const isTask = activity.type === 'task';

  const defaultTab = isSubprocess ? 'hierarchy' : isTask ? 'subactivities' : 'documents';

  const reusableTarget = activity.reusableRef
    ? mapProcesses.find((p) => p.id === activity.reusableRef)
    : undefined;

  const handleOpenEmbeddedDiagram = () => {
    if (activity.reusableRef) {
      toast.message('Abre el proceso referenciado desde el mapa principal.');
      return;
    }
    pushScope(activity.id);
    onClose();
    toast.success('Diagrama interno del subproceso');
  };

  const handleRemoveFromDiagram = () => {
    const innerHint =
      activity.type === 'subprocess' && activity.embeddedDetail
        ? ' También se elimina el diagrama interno embebido.'
        : '';
    if (
      confirm(
        `¿Eliminar «${activity.name}» del diagrama?${innerHint} Se quitarán todas las flechas que lleguen o salgan de este nodo.`,
      )
    ) {
      removeActivityFromCurrent(activity.id);
      onClose();
      toast.success('Elemento eliminado del diagrama');
    }
  };

  const handleReusableChange = (value: string) => {
    if (value === '__embedded') {
      setSubprocessReusableRef(activity.id, null);
      toast.success('Modo subproceso embebido');
      return;
    }
    setSubprocessReusableRef(activity.id, value);
    toast.success('Subproceso reutilizable vinculado');
  };

  const getGatewayTypeLabel = () => {
    switch (activity.gatewayType) {
      case 'exclusive': return 'Exclusiva (XOR)';
      case 'parallel': return 'Paralela (AND)';
      case 'inclusive': return 'Inclusiva (OR)';
      default: return 'Compuerta';
    }
  };

  const handleAddDocument = () => {
    const newDoc: Document = {
      id: `doc-${Date.now()}`,
      name: docForm.name,
      type: docForm.type,
      status: docForm.status,
      version: docForm.version,
      lastModified: new Date().toISOString().split('T')[0],
      modifiedBy: 'Usuario Actual',
      history: [{
        version: docForm.version,
        date: new Date().toISOString().split('T')[0],
        author: 'Usuario Actual',
        changes: 'Creación inicial del documento'
      }]
    };
    
    // Add to library
    addToLibrary(newDoc);
    
    // Link to activity
    linkDocument(activity.id, newDoc.id);
    
    setIsAddDocOpen(false);
    setDocForm({ name: '', type: 'PRO', status: 'pending', version: 'v1.0' });
    toast.success('Documento creado y vinculado');
  };

  const handleLinkDocument = (docId: string) => {
    linkDocument(activity.id, docId);
    setIsLinkDocOpen(false);
    toast.success('Documento vinculado');
  };

  const handleUpdateDocument = () => {
    if (!editingDoc) return;
    updateInLibrary(editingDoc.id, docForm);
    setEditingDoc(null);
    setDocForm({ name: '', type: 'PRO', status: 'pending', version: 'v1.0' });
    toast.success('Documento actualizado');
  };

  const handleUnlinkDocument = (docId: string, docName: string) => {
    if (confirm(`¿Desvincular el documento "${docName}" de esta actividad?`)) {
      unlinkDocument(activity.id, docId);
      toast.success('Documento desvinculado');
    }
  };

  const handleAddSubActivity = () => {
    const newSubAct: SubActivity = {
      id: `sub-${Date.now()}`,
      name: subActForm.name,
      description: subActForm.description,
      responsible: subActForm.responsible,
    };
    
    addSubActivity(activity.id, newSubAct);
    setIsAddSubActOpen(false);
    setSubActForm({ name: '', description: '', responsible: '' });
    toast.success('Sub-actividad agregada');
  };

  const handleUpdateSubActivity = () => {
    if (!editingSub) return;
    updateSubActivity(activity.id, editingSub.id, subActForm);
    setEditingSub(null);
    setSubActForm({ name: '', description: '', responsible: '' });
    toast.success('Sub-actividad actualizada');
  };

  const handleDeleteSubActivity = (subId: string, subName: string) => {
    if (confirm(`¿Eliminar la sub-actividad "${subName}"?`)) {
      deleteSubActivity(activity.id, subId);
      toast.success('Sub-actividad eliminada');
    }
  };

  const openEditDoc = (doc: Document) => {
    setEditingDoc(doc);
    setDocForm({
      name: doc.name,
      type: doc.type,
      status: doc.status,
      version: doc.version,
    });
  };

  const openEditSubAct = (sub: SubActivity) => {
    setEditingSub(sub);
    setSubActForm({
      name: sub.name,
      description: sub.description,
      responsible: sub.responsible,
    });
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/20 z-40"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[min(100vw,36rem)] min-h-0 flex-col border-l border-border bg-card shadow-2xl sm:max-w-md"
            >
              {/* Header */}
              <div className="border-b border-border p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="mb-1 text-lg font-semibold text-foreground">
                      {isSubprocess ? 'Subproceso' : isGateway ? 'Compuerta' : isEvent ? 'Evento' : 'Actividad'}
                    </h2>
                    <p className="truncate text-sm text-muted-foreground">{activity.name}</p>
                    {isGateway && (
                      <p className="mt-1 text-xs text-muted-foreground">{getGatewayTypeLabel()}</p>
                    )}
                    {isEvent && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Evento:{' '}
                        {activity.eventType === 'start'
                          ? 'Inicio'
                          : activity.eventType === 'end'
                            ? 'Fin'
                            : activity.eventType ?? '—'}
                      </p>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar panel">
                    <X className="size-5" />
                  </Button>
                </div>
              </div>

              {/* Tabs */}
              <Tabs key={activity.id} defaultValue={defaultTab} className="flex min-h-0 flex-1 flex-col">
                <TabsList className="mx-4 mt-3 grid w-auto shrink-0" style={{ gridTemplateColumns: `repeat(${isTask || isSubprocess ? 2 : 1}, minmax(0, 1fr))` }}>
                  {isSubprocess && (
                    <TabsTrigger value="hierarchy" className="gap-2">
                      <Layers className="size-4" />
                      Jerarquía BPM
                    </TabsTrigger>
                  )}
                  {isTask && (
                    <TabsTrigger value="subactivities" className="gap-2">
                      <ListTodo className="size-4" />
                      Sub-actividades
                    </TabsTrigger>
                  )}
                  <TabsTrigger value="documents" className="gap-2">
                    <FileText className="size-4" />
                    Documentos
                  </TabsTrigger>
                </TabsList>

                {isSubprocess && (
                  <TabsContent value="hierarchy" className="mt-0 flex flex-1 flex-col">
                    <div className="space-y-4 p-5">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        Modelo tipo Bizagi/BPMN: el subproceso puede ser <strong>embebido</strong> (diagrama
                        interno anidado) o <strong>reutilizable</strong> (referencia a otro proceso del mapa).
                        Los documentos se vinculan en la pestaña Documentos.
                      </p>

                      <div className="space-y-2">
                        <Label>Modo de subproceso</Label>
                        <Select
                          value={activity.reusableRef ?? '__embedded'}
                          onValueChange={handleReusableChange}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__embedded">Embebido (diagrama interno)</SelectItem>
                            {mapProcesses.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                Reutilizable: {p.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {activity.reusableRef ? (
                        <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
                          <p className="font-medium text-foreground">
                            Referencia: {reusableTarget?.name ?? activity.reusableRef}
                          </p>
                          <p className="mt-2 text-muted-foreground">
                            Abre el proceso en el mapa para ver o editar su diagrama principal.
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            className="mt-3 w-full gap-2"
                            onClick={() => {
                              navigate(`/process/${activity.reusableRef}`);
                              onClose();
                            }}
                          >
                            <ExternalLink className="size-4" />
                            Ir al proceso
                          </Button>
                        </div>
                      ) : (
                        <>
                          <div className="rounded-lg border border-dashed border-primary/40 bg-primary/5 p-4 text-sm text-muted-foreground">
                            {activity.embeddedDetail?.activities?.length
                              ? `Contiene ${activity.embeddedDetail.activities.length} elementos en el diagrama interno.`
                              : 'Aún no hay diagrama interno; se creará al abrir.'}
                          </div>
                          <Button type="button" className="w-full gap-2" onClick={handleOpenEmbeddedDiagram}>
                            <Layers className="size-4" />
                            Abrir diagrama interno
                          </Button>
                        </>
                      )}
                    </div>
                  </TabsContent>
                )}

                {isTask && (
                  <TabsContent value="subactivities" className="mt-0 flex flex-1 flex-col">
                    <div className="border-b border-border p-5">
                      <Button type="button" onClick={() => setIsAddSubActOpen(true)} className="w-full">
                        <Plus className="mr-2 size-4" />
                        Agregar sub-actividad
                      </Button>
                    </div>

                    <ScrollArea className="flex-1">
                      <div className="space-y-3 p-5">
                        {!activity.subActivities || activity.subActivities.length === 0 ? (
                          <div className="py-12 text-center">
                            <ListTodo className="mx-auto mb-3 size-12 text-muted-foreground/40" />
                            <p className="text-sm text-muted-foreground">No hay sub-actividades de checklist</p>
                          </div>
                        ) : (
                          activity.subActivities.map((sub) => (
                            <div
                              key={sub.id}
                              className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/30"
                            >
                              <div className="mb-2 flex items-start justify-between">
                                <h4 className="font-semibold text-foreground">{sub.name}</h4>
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-8"
                                    onClick={() => openEditSubAct(sub)}
                                  >
                                    <Edit className="size-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-8 text-destructive"
                                    onClick={() => handleDeleteSubActivity(sub.id, sub.name)}
                                  >
                                    <Trash2 className="size-3" />
                                  </Button>
                                </div>
                              </div>
                              <p className="mb-2 text-sm text-muted-foreground">{sub.description}</p>
                              <p className="text-xs text-muted-foreground">Responsable: {sub.responsible}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                )}

                {/* Documentos Tab */}
                <TabsContent value="documents" className="flex-1 flex flex-col mt-0">
                  <div className="p-6 border-b border-slate-200 space-y-2">
                    <Button onClick={() => setIsAddDocOpen(true)} className="w-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Crear Nuevo Documento
                    </Button>
                    <Button onClick={() => setIsLinkDocOpen(true)} variant="outline" className="w-full">
                      <Link2 className="w-4 h-4 mr-2" />
                      Vincular Documento Existente
                    </Button>
                  </div>
                  
                  <ScrollArea className="flex-1">
                    <div className="p-6 space-y-3">
                      {linkedDocuments.length === 0 ? (
                        <div className="text-center py-12">
                          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                          <p className="text-slate-500">No hay documentos vinculados</p>
                        </div>
                      ) : (
                        linkedDocuments.map((doc) => (
                          <div key={doc.id} className="border border-slate-200 rounded-lg p-4 bg-white hover:border-slate-300 transition-colors">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge className={cn('text-xs font-medium border', typeColors[doc.type])}>
                                    {typeLabels[doc.type]}
                                  </Badge>
                                  <Badge 
                                    variant={doc.status === 'approved' ? 'default' : 'secondary'}
                                    className={cn('text-xs', doc.status === 'approved' && 'bg-emerald-500 hover:bg-emerald-600')}
                                  >
                                    {doc.status === 'approved' ? 'Aprobado' : 'Pendiente'}
                                  </Badge>
                                </div>
                                <h4 className="font-semibold text-slate-900 mb-1">{doc.name}</h4>
                                <p className="text-xs text-slate-500">Versión: {doc.version}</p>
                              </div>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => openEditDoc(doc)}>
                                  <Edit className="w-3 h-3" />
                                </Button>
                                <Button variant="ghost" size="icon" className="w-7 h-7 text-red-600" onClick={() => handleUnlinkDocument(doc.id, doc.name)}>
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>

              <div className="shrink-0 border-t border-border bg-muted/30 p-4">
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full gap-2"
                  onClick={handleRemoveFromDiagram}
                >
                  <Trash2 className="size-4" />
                  Eliminar del diagrama
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add/Edit Document Dialog */}
      <Dialog open={isAddDocOpen || editingDoc !== null} onOpenChange={(open) => {
        if (!open) {
          setIsAddDocOpen(false);
          setEditingDoc(null);
          setDocForm({ name: '', type: 'PRO', status: 'pending', version: 'v1.0' });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDoc ? 'Editar Documento' : 'Nuevo Documento'}</DialogTitle>
            <DialogDescription>
              {editingDoc ? 'Modifica los datos del documento en la biblioteca.' : 'Crea un nuevo documento que se agregará a la biblioteca y se vinculará a esta actividad.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Nombre</Label>
              <Input value={docForm.name} onChange={(e) => setDocForm({ ...docForm, name: e.target.value })} />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select value={docForm.type} onValueChange={(value) => setDocForm({ ...docForm, type: value as Document['type'] })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PC">Política (PC)</SelectItem>
                  <SelectItem value="PRO">Procedimiento (PRO)</SelectItem>
                  <SelectItem value="FO">Formato (FO)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Estado</Label>
              <Select value={docForm.status} onValueChange={(value) => setDocForm({ ...docForm, status: value as Document['status'] })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="approved">Aprobado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Versión</Label>
              <Input value={docForm.version} onChange={(e) => setDocForm({ ...docForm, version: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsAddDocOpen(false);
              setEditingDoc(null);
              setDocForm({ name: '', type: 'PRO', status: 'pending', version: 'v1.0' });
            }}>
              Cancelar
            </Button>
            <Button onClick={editingDoc ? handleUpdateDocument : handleAddDocument}>
              {editingDoc ? 'Actualizar' : 'Crear y Vincular'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Link Existing Document Dialog */}
      <Dialog open={isLinkDocOpen} onOpenChange={setIsLinkDocOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Vincular Documento Existente</DialogTitle>
            <DialogDescription>
              Selecciona un documento de la biblioteca para vincularlo a esta actividad.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[400px]">
            <div className="space-y-3 p-4">
              {availableDocuments.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">No hay documentos aprobados disponibles para vincular</p>
                </div>
              ) : (
                availableDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="border border-slate-200 rounded-lg p-4 bg-white hover:border-emerald-500 transition-colors cursor-pointer"
                    onClick={() => handleLinkDocument(doc.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={cn('text-xs font-medium border', typeColors[doc.type])}>
                            {typeLabels[doc.type]}
                          </Badge>
                          <Badge className="text-xs bg-emerald-500">
                            Aprobado
                          </Badge>
                        </div>
                        <h4 className="font-semibold text-slate-900 mb-1">{doc.name}</h4>
                        <p className="text-xs text-slate-500">Versión: {doc.version}</p>
                      </div>
                      <Link2 className="w-5 h-5 text-emerald-500" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLinkDocOpen(false)}>
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit SubActivity Dialog */}
      <Dialog open={isAddSubActOpen || editingSub !== null} onOpenChange={(open) => {
        if (!open) {
          setIsAddSubActOpen(false);
          setEditingSub(null);
          setSubActForm({ name: '', description: '', responsible: '' });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSub ? 'Editar Sub-Actividad' : 'Nueva Sub-Actividad'}</DialogTitle>
            <DialogDescription>
              Detalle operativo de la tarea (checklist); no sustituye al subproceso BPM del diagrama.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Nombre</Label>
              <Input value={subActForm.name} onChange={(e) => setSubActForm({ ...subActForm, name: e.target.value })} />
            </div>
            <div>
              <Label>Descripción</Label>
              <Input value={subActForm.description} onChange={(e) => setSubActForm({ ...subActForm, description: e.target.value })} />
            </div>
            <div>
              <Label>Responsable</Label>
              <Input value={subActForm.responsible} onChange={(e) => setSubActForm({ ...subActForm, responsible: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsAddSubActOpen(false);
              setEditingSub(null);
              setSubActForm({ name: '', description: '', responsible: '' });
            }}>
              Cancelar
            </Button>
            <Button onClick={editingSub ? handleUpdateSubActivity : handleAddSubActivity}>
              {editingSub ? 'Actualizar' : 'Agregar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}