import type { CrudConfig } from '@/features/crud/types'

export const capacidadConfig: CrudConfig = {
  resource: 'capacidad',
  ruta: '/capacidad',
  title: 'Capacidades',
  singular: 'capacidad',
  description: 'Capacidades de cada competencia (currículo).',
  queryKey: 'capacidad',
  searchField: 'nombre_capacidad',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre_capacidad', label: 'Nombre' },
    { key: 'competencia_id', label: 'Competencia', kind: 'relation', path: 'competencia.nombre_competencia' },
  ],
  fields: [
    {
      name: 'competencia_id',
      label: 'Competencia',
      type: 'select',
      required: true,
      source: 'competencias',
    },
    { name: 'nombre_capacidad', label: 'Nombre', type: 'text', required: true, maxLength: 200 },
  ],
  selectSources: {
    competencias: { resource: 'competencia', labelField: 'nombre_competencia' },
  },
}
