import type { CrudConfig } from '@/features/crud/types'

export const competenciaConfig: CrudConfig = {
  resource: 'competencia',
  ruta: '/competencia',
  title: 'Competencias',
  singular: 'competencia',
  description: 'Competencias CNEB (área curricular) y PCI (curso).',
  queryKey: 'competencia',
  searchField: 'nombre_competencia',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre_competencia', label: 'Nombre' },
    { key: 'area_curricular_id', label: 'Área curricular', kind: 'relation', path: 'area_curricular.nombre' },
    { key: 'curso_id', label: 'Curso' },
  ],
  fields: [
    { name: 'curso_id', label: 'Curso', type: 'select', required: true, source: 'cursos' },
    {
      name: 'area_curricular_id',
      label: 'Área curricular',
      type: 'select',
      source: 'areas-curriculares',
    },
    { name: 'nombre_competencia', label: 'Nombre', type: 'text', required: true, maxLength: 150 },
  ],
  selectSources: {
    cursos: { resource: 'curso', labelField: 'nombre' },
    'areas-curriculares': { resource: 'area-curricular', labelField: 'nombre', sort: 'nombre' },
  },
}
