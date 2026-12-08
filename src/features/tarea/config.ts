import type { CrudConfig } from '@/features/crud/types'

export const tareaConfig: CrudConfig = {
  resource: 'tarea',
  ruta: '/tarea',
  title: 'Tareas',
  singular: 'tarea',
  description: 'Tareas del aula virtual.',
  queryKey: 'tarea',
  searchField: 'titulo',
  searchPlaceholder: 'Buscar por título…',
  columns: [
    { key: 'titulo', label: 'Título' },
    { key: 'recurso_id', label: 'Recurso' },
    { key: 'docente_id', label: 'Docente' },
    { key: 'fecha_entrega', label: 'Entrega', kind: 'date' },
    { key: 'nota_maxima', label: 'Nota máx.' },
    { key: 'estado', label: 'Estado' },
  ],
  fields: [
    { name: 'recurso_id', label: 'Recurso', type: 'select', required: true, source: 'recursos' },
    { name: 'docente_id', label: 'Docente', type: 'select', required: true, source: 'docentes' },
    { name: 'titulo', label: 'Título', type: 'text', required: true, maxLength: 200 },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'fecha_entrega', label: 'Fecha de entrega', type: 'date' },
    { name: 'nota_maxima', label: 'Nota máxima', type: 'number' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. abierta' },
  ],
  selectSources: {
    recursos: { resource: 'recurso', labelField: 'nombre' },
    docentes: { resource: 'docente', labelField: ['nombres', 'apellidos'] },
  },
}
