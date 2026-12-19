import type { CrudConfig } from '@/features/crud/types'

export const examenConfig: CrudConfig = {
  resource: 'examen',
  ruta: '/examen',
  title: 'Exámenes',
  singular: 'examen',
  description: 'Exámenes del aula virtual.',
  queryKey: 'examen',
  searchField: 'titulo',
  searchPlaceholder: 'Buscar por título…',
  columns: [
    { key: 'titulo', label: 'Título' },
    { key: 'recurso_id', label: 'Recurso' },
    { key: 'docente_id', label: 'Docente' },
    { key: 'fecha_apertura', label: 'Apertura', kind: 'date' },
    { key: 'fecha_cierre', label: 'Cierre', kind: 'date' },
    { key: 'nota_maxima', label: 'Nota máx.' },
    { key: 'estado', label: 'Estado' },
  ],
  fields: [
    { name: 'recurso_id', label: 'Recurso', type: 'select', required: true, source: 'recursos' },
    { name: 'docente_id', label: 'Docente', type: 'select', required: true, source: 'docentes' },
    { name: 'titulo', label: 'Título', type: 'text', required: true, maxLength: 200 },
    { name: 'fecha_apertura', label: 'Fecha de apertura', type: 'date' },
    { name: 'fecha_cierre', label: 'Fecha de cierre', type: 'date' },
    { name: 'nota_maxima', label: 'Nota máxima', type: 'number' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. abierto' },
  ],
  selectSources: {
    recursos: { resource: 'recurso', labelField: 'nombre' },
    docentes: { resource: 'docente', labelField: ['nombres', 'apellidos'] },
  },
}



