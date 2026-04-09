import { X, FileText, Clock, User, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Document } from '../../data/mockData';
import { useState } from 'react';
import { cn } from './ui/utils';

interface DocumentPanelProps {
  isOpen: boolean;
  onClose: () => void;
  documents: Document[];
  activityName: string;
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

export function DocumentPanel({ isOpen, onClose, documents, activityName }: DocumentPanelProps) {
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-[480px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 mb-1">Documentos Vinculados</h2>
                  <p className="text-sm text-slate-600">{activityName}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <ScrollArea className="flex-1">
              <div className="p-6 space-y-4">
                {documents.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No hay documentos vinculados</p>
                  </div>
                ) : (
                  documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="border border-slate-200 rounded-lg overflow-hidden hover:border-slate-300 transition-colors"
                    >
                      {/* Document Card */}
                      <div className="p-4 bg-white">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={cn('text-xs font-medium border', typeColors[doc.type])}>
                                {typeLabels[doc.type]}
                              </Badge>
                              <Badge 
                                variant={doc.status === 'approved' ? 'default' : 'secondary'}
                                className={cn(
                                  'text-xs',
                                  doc.status === 'approved' && 'bg-emerald-500 hover:bg-emerald-600'
                                )}
                              >
                                {doc.status === 'approved' ? 'Aprobado' : 'Pendiente'}
                              </Badge>
                            </div>
                            <h3 className="font-semibold text-slate-900 mb-1">{doc.name}</h3>
                            <p className="text-sm text-slate-600">Versión: {doc.version}</p>
                          </div>
                          <FileText className="w-5 h-5 text-slate-400 flex-shrink-0" />
                        </div>

                        <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{doc.lastModified}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            <span>{doc.modifiedBy}</span>
                          </div>
                        </div>

                        <Button size="sm" className="w-full bg-slate-900 hover:bg-slate-800">
                          <FileText className="w-4 h-4 mr-2" />
                          Ver PDF
                        </Button>
                      </div>

                      {/* History Collapsible */}
                      {doc.history.length > 0 && (
                        <Collapsible
                          open={expandedDoc === doc.id}
                          onOpenChange={(open) => setExpandedDoc(open ? doc.id : null)}
                        >
                          <CollapsibleTrigger className="w-full px-4 py-2 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between text-sm font-medium text-slate-700">
                            <span>Historial de Cambios</span>
                            <ChevronDown 
                              className={cn(
                                'w-4 h-4 transition-transform',
                                expandedDoc === doc.id && 'rotate-180'
                              )} 
                            />
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="p-4 bg-slate-50 border-t border-slate-200">
                              <div className="space-y-3">
                                {doc.history.map((entry, index) => (
                                  <div key={index} className="relative pl-4 border-l-2 border-slate-300">
                                    <div className="absolute -left-[5px] top-1 w-2 h-2 bg-slate-400 rounded-full" />
                                    <div className="mb-1">
                                      <span className="font-medium text-sm text-slate-900">{entry.version}</span>
                                      <span className="text-xs text-slate-500 ml-2">{entry.date}</span>
                                    </div>
                                    <p className="text-xs text-slate-600 mb-1">{entry.changes}</p>
                                    <p className="text-xs text-slate-500">Por: {entry.author}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      )}
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <Button variant="outline" className="w-full" onClick={onClose}>
                Cerrar
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
