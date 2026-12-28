import type { CrudConfig } from '@/features/crud/types'

export const competenciaConfig: CrudConfig = {
  resource: 'competencia',
  ruta: '/competencia',
  title: 'Competencias',
  singular: 'competencia',
  description: 'Competencias CNEB (área curricular) y PCI (área académica).',
  queryKey: 'competencia',
  searchField: 'nombre_competencia',
  searchPlaceholder: 'Buscar por nombre.',
  columns: [
    { key: 'nombre_competencia', label: 'Nombre' },
    { key: 'area_curricular_id', label: 'Área curricular', kind: 'relation', path: 'area_curricular.nombre' },
    { key: 'area_academica_id', label: 'Área académica', kind: 'relation', path: 'area_academica.nombre' },
  ],
  fields: [
    {
      name: 'area_academica_id',
      label: 'Área académica',
      type: 'select',
      required: true,
      source: 'areasAcademicas',
    },
    {
      name: 'area_curricular_id',
      label: 'Área curricular',
      type: 'select',
      source: 'areas-curriculares',
    },
    { name: 'nombre_competencia', label: 'Nombre', type: 'text', required: true, maxLength: 150 },
  ],
  selectSources: {
    areasAcademicas: {
      resource: 'area-academica',
      labelField: ['grado.nombre', 'nombre'],
      sort: 'nombre',
    },
    'areas-curriculares': { resource: 'area-curricular', labelField: 'nombre', sort: 'nombre' },
  },
}
