import type { CrudConfig } from '@/features/crud/types'

export const competenciaConfig: CrudConfig = {
  resource: 'competencia',
  ruta: '/competencia',
  title: 'Competencias',
  singular: 'competencia',
  description: 'Competencias por curso.',
  queryKey: 'competencia',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'curso_id', label: 'Curso' },
  ],
  fields: [
    { name: 'curso_id', label: 'Curso', type: 'select', required: true, source: 'cursos' },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 150 },
  ],
  selectSources: {
    cursos: { resource: 'curso', labelField: 'nombre' },
  },
}
