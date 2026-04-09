import { useState, useMemo } from 'react';
import { Search, Download, Eye, Filter, FileText } from 'lucide-react';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { ScrollArea } from '../components/ui/scroll-area';
import type { Document } from '../../data/mockData';
import { useDocumentLibrary } from '../../contexts/DocumentLibraryContext';
import { cn } from '../components/ui/utils';
import { motion } from 'motion/react';
import { StatCard } from '../components/layout/StatCard';

const typeColors: Record<Document['type'], string> = {
  PC: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-900/60',
  PRO: 'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-900/60',
  FO: 'bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-900/60',
};

const typeLabels: Record<Document['type'], string> = {
  PC: 'Política',
  PRO: 'Procedimiento',
  FO: 'Formato',
};

export function BibliotecaDocumentalPage() {
  const { getApprovedDocuments } = useDocumentLibrary();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);

  const approvedDocuments = useMemo(() => getApprovedDocuments(), [getApprovedDocuments]);

  const filteredDocuments = useMemo(() => {
    return approvedDocuments.filter((doc) => {
      const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'all' || doc.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [approvedDocuments, searchQuery, typeFilter]);

  const stats = useMemo(() => {
    const total = approvedDocuments.length;
    const pc = approvedDocuments.filter((d) => d.type === 'PC').length;
    const pro = approvedDocuments.filter((d) => d.type === 'PRO').length;
    const fo = approvedDocuments.filter((d) => d.type === 'FO').length;
    return { total, pc, pro, fo };
  }, [approvedDocuments]);

  const handleViewDocument = (doc: Document) => {
    setSelectedDoc(doc);
  };

  const handleDownloadDocument = (doc: Document) => {
    alert(`Descargando: ${doc.name} (${doc.version})`);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <section
        aria-labelledby="biblioteca-resumen-heading"
        className="border-b border-border bg-card px-4 py-4 sm:px-6 lg:px-8"
      >
        <h2 id="biblioteca-resumen-heading" className="sr-only">
          Resumen de documentos aprobados
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <StatCard label="Total documentos" value={stats.total} />
          <StatCard label="Políticas (PC)" value={stats.pc} tone="red" />
          <StatCard label="Procedimientos (PRO)" value={stats.pro} tone="yellow" />
          <StatCard label="Formatos (FO)" value={stats.fo} tone="green" />
        </div>
      </section>

      <div className="border-b border-border bg-card px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              placeholder="Buscar por nombre o actividad…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 border-border bg-background pl-10"
              aria-label="Buscar documentos"
            />
          </div>
          <div className="flex items-center gap-2 sm:shrink-0">
            <Filter className="size-4 text-muted-foreground sm:hidden" aria-hidden />
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-10 w-full border-border bg-background sm:w-[200px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los tipos</SelectItem>
                <SelectItem value="PC">Políticas (PC)</SelectItem>
                <SelectItem value="PRO">Procedimientos (PRO)</SelectItem>
                <SelectItem value="FO">Formatos (FO)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="p-4 sm:p-6 lg:p-8">
          {filteredDocuments.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 py-16 text-center">
              <FileText className="mb-4 size-14 text-muted-foreground/50" aria-hidden />
              <h3 className="text-base font-semibold text-foreground">No se encontraron documentos</h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                {searchQuery || typeFilter !== 'all'
                  ? 'Prueba con otros términos o restablece el filtro de tipo.'
                  : 'Aún no hay documentos aprobados en la biblioteca.'}
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredDocuments.map((doc) => (
                <li key={doc.id}>
                  <motion.article
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                    className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <Badge className={cn('border text-xs font-medium', typeColors[doc.type])}>
                        {typeLabels[doc.type]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{doc.version}</span>
                    </div>

                    <h3 className="mb-2 line-clamp-2 text-base font-semibold leading-snug text-foreground">
                      {doc.name}
                    </h3>

                    <div className="mb-4 space-y-1 text-xs text-muted-foreground">
                      <div>
                        <span className="font-medium text-foreground/80">Modificado:</span> {doc.lastModified}
                      </div>
                      <div>
                        <span className="font-medium text-foreground/80">Por:</span> {doc.modifiedBy}
                      </div>
                    </div>

                    <div className="mt-auto flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-border"
                        onClick={() => handleViewDocument(doc)}
                      >
                        <Eye className="mr-1 size-3.5" />
                        Ver
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-border"
                        onClick={() => handleDownloadDocument(doc)}
                      >
                        <Download className="mr-1 size-3.5" />
                        Descargar
                      </Button>
                    </div>
                  </motion.article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ScrollArea>

      <Dialog open={selectedDoc !== null} onOpenChange={(open) => !open && setSelectedDoc(null)}>
        <DialogContent className="max-h-[90dvh] max-w-2xl gap-0 overflow-hidden p-0 sm:rounded-xl">
          <DialogHeader className="space-y-0 border-b border-border px-6 py-4 text-left">
            <div className="flex items-start justify-between gap-3 pr-8">
              <DialogTitle className="text-left text-lg">Detalle del documento</DialogTitle>
              {selectedDoc && (
                <Badge className={cn('shrink-0 border text-xs font-medium', typeColors[selectedDoc.type])}>
                  {typeLabels[selectedDoc.type]}
                </Badge>
              )}
            </div>
            <DialogDescription className="sr-only">
              Metadatos, historial de versiones y acciones del documento seleccionado.
            </DialogDescription>
          </DialogHeader>

          {selectedDoc && (
            <div className="overflow-y-auto px-6 py-5">
              <h3 className="mb-4 text-base font-semibold text-foreground">{selectedDoc.name}</h3>

              <dl className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Versión</dt>
                  <dd className="mt-1 text-sm text-foreground">{selectedDoc.version}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Estado</dt>
                  <dd className="mt-1">
                    <Badge className="bg-primary text-primary-foreground hover:bg-primary/90">Aprobado</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Última modificación</dt>
                  <dd className="mt-1 text-sm text-foreground">{selectedDoc.lastModified}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">Modificado por</dt>
                  <dd className="mt-1 text-sm text-foreground">{selectedDoc.modifiedBy}</dd>
                </div>
              </dl>

              <div>
                <h4 className="mb-3 text-sm font-semibold text-foreground">Historial de versiones</h4>
                <ul className="space-y-3">
                  {selectedDoc.history.map((entry, index) => (
                    <li
                      key={`${entry.version}-${index}`}
                      className="rounded-lg border border-border bg-muted/40 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">{entry.version}</span>
                        <span className="text-xs text-muted-foreground">{entry.date}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/80">Autor:</span> {entry.author}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/80">Cambios:</span> {entry.changes}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => setSelectedDoc(null)}>
                  Cerrar
                </Button>
                <Button className="w-full sm:w-auto" onClick={() => handleDownloadDocument(selectedDoc)}>
                  <Download className="mr-2 size-4" />
                  Descargar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
