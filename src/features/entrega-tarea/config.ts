import type { CrudConfig } from '@/features/crud/types'

export const entregaTareaConfig: CrudConfig = {
  resource: 'entrega-tarea',
  ruta: '/entrega-tarea',
  title: 'Entregas de Tareas',
  singular: 'entrega de tarea',
  description: 'Entregas de estudiantes por tarea.',
  queryKey: 'entrega-tarea',
  columns: [
    { key: 'tarea_id', label: 'Tarea' },
    { key: 'estudiante_id', label: 'Estudiante' },
    { key: 'fecha_entrega', label: 'Fecha', kind: 'date' },
    { key: 'estado', label: 'Estado' },
    { key: 'observacion', label: 'Observación' },
  ],
  fields: [
    { name: 'tarea_id', label: 'Tarea', type: 'select', required: true, source: 'tareas' },
    {
      name: 'estudiante_id',
      label: 'Estudiante',
      type: 'select',
      required: true,
      source: 'estudiantes',
    },
    { name: 'fecha_entrega', label: 'Fecha de entrega', type: 'date' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. entregada' },
    { name: 'observacion', label: 'Observación', type: 'text', maxLength: 200 },
  ],
  selectSources: {
    tareas: { resource: 'tarea', labelField: 'titulo' },
    estudiantes: { resource: 'estudiante', labelField: ['nombres', 'apellidos'] },
  },
}
