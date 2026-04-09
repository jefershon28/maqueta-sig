import { MarkerType } from '@xyflow/react';
import type { StoredProcessDefinition } from './types';

const now = () => new Date().toISOString();

export function createSeedProcesses(): StoredProcessDefinition[] {
  return [
    {
      id: 'pd-demo-1',
      name: 'Solicitud de compra',
      description: 'Flujo demo: inicio → tarea → aprobación → fin',
      allowCrossPoolConnections: false,
      allowLoopConnections: true,
      updatedAt: now(),
      pools: [{ id: 'pool-main', name: 'Proceso principal' }],
      lanes: [
        { id: 'lane-sol', poolId: 'pool-main', name: 'Solicitante', y: 40, height: 150 },
        { id: 'lane-apr', poolId: 'pool-main', name: 'Aprobador', y: 190, height: 150 },
      ],
      nodes: [
        {
          id: 'n-start',
          type: 'pdStart',
          position: { x: 80, y: 120 },
          data: { label: 'Inicio', kind: 'start', laneId: 'lane-sol' },
        },
        {
          id: 'n-task',
          type: 'pdTask',
          position: { x: 280, y: 110 },
          data: {
            label: 'Registrar solicitud',
            kind: 'task',
            laneId: 'lane-sol',
            form: {
              step: 'Registro',
              fields: [
                { id: 'f1', label: 'Importe estimado', type: 'number' },
                { id: 'f2', label: 'Justificación', type: 'textarea' },
              ],
            },
            taskDocuments: [
              { id: 'doc-d1', name: 'Términos de referencia', url: '#' },
            ],
            subActivities: [
              {
                id: 'sa-1',
                title: 'Validar datos',
                kind: 'task',
                documents: [{ id: 'doc-nested-1', name: 'Checklist interno', url: '#' }],
                children: [
                  {
                    id: 'sa-1-1',
                    title: 'Revisión documental',
                    kind: 'document',
                    documents: [{ id: 'doc-nested-2', name: 'Plantilla revisión' }],
                  },
                ],
              },
            ],
          },
        },
        {
          id: 'n-appr',
          type: 'pdApproval',
          position: { x: 520, y: 100 },
          data: {
            label: 'Aprobación jefe área',
            kind: 'approval',
            laneId: 'lane-apr',
            form: {
              step: 'Aprobación',
              fields: [
                { id: 'f1', label: 'Comentario', type: 'text' },
              ],
            },
          },
        },
        {
          id: 'n-end',
          type: 'pdEnd',
          position: { x: 760, y: 120 },
          data: { label: 'Fin', kind: 'end', laneId: 'lane-apr' },
        },
      ],
      edges: [
        {
          id: 'e1',
          source: 'n-start',
          target: 'n-task',
          markerEnd: { type: MarkerType.ArrowClosed },
        },
        {
          id: 'e2',
          source: 'n-task',
          target: 'n-appr',
          markerEnd: { type: MarkerType.ArrowClosed },
        },
        {
          id: 'e3',
          source: 'n-appr',
          target: 'n-end',
          markerEnd: { type: MarkerType.ArrowClosed },
        },
      ],
    },
    {
      id: 'pd-demo-2',
      name: 'Proceso vacío',
      description: 'Plantilla para diseñar desde cero',
      allowCrossPoolConnections: false,
      allowLoopConnections: true,
      updatedAt: now(),
      pools: [{ id: 'pool-main-2', name: 'Proceso principal' }],
      lanes: [{ id: 'lane-base-2', poolId: 'pool-main-2', name: 'General', y: 80, height: 170 }],
      nodes: [
        {
          id: 'n-start-2',
          type: 'pdStart',
          position: { x: 120, y: 140 },
          data: { label: 'Inicio', kind: 'start', laneId: 'lane-base-2' },
        },
      ],
      edges: [],
    },
  ];
}
