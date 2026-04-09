import { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, FileText, ArrowRight } from 'lucide-react';
import { activities, swimlanes } from '../../data/mockData';
import { DocumentPanel } from './DocumentPanel';
import { Badge } from './ui/badge';
import { cn } from './ui/utils';

export function SwimlanesView() {
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const handleActivityClick = (activityId: string) => {
    const activity = activities.find(a => a.id === activityId);
    if (activity && activity.documentCount > 0) {
      setSelectedActivity(activityId);
      setIsPanelOpen(true);
    }
  };

  const selectedActivityData = activities.find(a => a.id === selectedActivity);

  return (
    <div className="w-full h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="p-6 bg-white border-b border-slate-200">
        <h2 className="text-2xl font-semibold text-slate-900 mb-1">Proceso: Operaciones</h2>
        <p className="text-slate-600">Diagrama de flujo detallado (Swimlanes)</p>
      </div>

      {/* Swimlanes Container */}
      <div className="flex-1 overflow-auto p-6">
        <div className="min-w-[1000px] bg-white rounded-xl shadow-sm border border-slate-200">
          {/* Swimlane Headers */}
          <div className="grid grid-cols-[200px_1fr] border-b border-slate-200">
            <div className="p-4 bg-slate-100 border-r border-slate-200 font-semibold text-slate-700">
              Departamento
            </div>
            <div className="p-4 bg-slate-100 font-semibold text-slate-700">
              Actividades del Proceso
            </div>
          </div>

          {/* Swimlanes */}
          {swimlanes.map((lane, laneIndex) => {
            const laneActivities = activities.filter(a => a.swimlane === lane);
            
            return (
              <div
                key={lane}
                className={cn(
                  'grid grid-cols-[200px_1fr] border-b border-slate-200 last:border-b-0',
                  laneIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                )}
              >
                {/* Lane Label */}
                <div className="p-6 border-r border-slate-200 flex items-center">
                  <div className="font-semibold text-slate-800">{lane}</div>
                </div>

                {/* Activities Canvas */}
                <div className="p-6 relative" style={{ minHeight: '140px' }}>
                  <div className="relative h-full">
                    {laneActivities.map((activity) => {
                      const isEvent = activity.type === 'event';
                      const hasDocuments = activity.documentCount > 0;

                      return (
                        <div
                          key={activity.id}
                          style={{
                            position: 'absolute',
                            left: `${activity.position.x}px`,
                            top: `${activity.position.y}px`,
                          }}
                        >
                          <motion.div
                            whileHover={hasDocuments ? { scale: 1.05, y: -2 } : {}}
                            className={cn(
                              'relative cursor-pointer group',
                              !hasDocuments && 'cursor-default'
                            )}
                            onClick={() => handleActivityClick(activity.id)}
                          >
                            {isEvent ? (
                              // Event (Circle)
                              <div className="w-16 h-16 rounded-full border-3 border-slate-700 bg-white flex items-center justify-center shadow-md">
                                <span className="text-xs font-medium text-slate-700 text-center px-1">
                                  {activity.name}
                                </span>
                              </div>
                            ) : (
                              // Task (Rounded Rectangle)
                              <div className="relative">
                                <div className="w-40 h-20 rounded-lg border-2 border-slate-300 bg-gradient-to-br from-white to-slate-50 shadow-md group-hover:shadow-lg transition-shadow flex items-center justify-center px-3">
                                  <Settings className="w-5 h-5 text-slate-500 mr-2 flex-shrink-0" />
                                  <span className="text-xs font-medium text-slate-800 text-center">
                                    {activity.name}
                                  </span>
                                </div>
                                
                                {/* Document Indicator */}
                                {hasDocuments && (
                                  <Badge 
                                    className="absolute -top-2 -right-2 bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1 shadow-md"
                                  >
                                    <FileText className="w-3 h-3" />
                                    {activity.documentCount}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </motion.div>
                        </div>
                      );
                    })}

                    {/* Connection Lines */}
                    {laneActivities.length > 1 && (
                      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
                        {laneActivities.slice(0, -1).map((activity, index) => {
                          const nextActivity = laneActivities[index + 1];
                          if (!nextActivity) return null;

                          const startX = activity.position.x + (activity.type === 'event' ? 32 : 80);
                          const startY = activity.position.y + (activity.type === 'event' ? 32 : 40);
                          const endX = nextActivity.position.x + (nextActivity.type === 'event' ? 32 : 0);
                          const endY = nextActivity.position.y + (nextActivity.type === 'event' ? 32 : 40);

                          return (
                            <g key={`${activity.id}-${nextActivity.id}`}>
                              <line
                                x1={startX}
                                y1={startY}
                                x2={endX - 10}
                                y2={endY}
                                stroke="#94a3b8"
                                strokeWidth="2"
                                markerEnd="url(#arrowhead)"
                              />
                            </g>
                          );
                        })}
                        <defs>
                          <marker
                            id="arrowhead"
                            markerWidth="10"
                            markerHeight="10"
                            refX="9"
                            refY="3"
                            orient="auto"
                          >
                            <polygon points="0 0, 10 3, 0 6" fill="#94a3b8" />
                          </marker>
                        </defs>
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 flex items-center justify-center gap-8 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full border-2 border-slate-700 bg-white" />
            <span>Evento (Inicio/Fin)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-5 rounded border-2 border-slate-300 bg-white flex items-center justify-center">
              <Settings className="w-3 h-3 text-slate-500" />
            </div>
            <span>Tarea/Actividad</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-500 text-white">
              <FileText className="w-3 h-3 mr-1" />
              2
            </Badge>
            <span>Documentos Vinculados</span>
          </div>
        </div>

        {/* Hint */}
        <div className="mt-4 text-center">
          <p className="text-sm text-slate-500 italic">
            💡 Haz clic en las actividades con documentos para ver el panel de gestión documental
          </p>
        </div>
      </div>

      {/* Document Panel */}
      {selectedActivityData && (
        <DocumentPanel
          isOpen={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
          documents={selectedActivityData.documents}
          activityName={selectedActivityData.name}
        />
      )}
    </div>
  );
}
