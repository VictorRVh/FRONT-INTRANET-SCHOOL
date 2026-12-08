import type { CrudConfig } from '@/features/crud/types'

export const capacidadConfig: CrudConfig = {
  resource: 'capacidad',
  ruta: '/capacidad',
  title: 'Capacidades',
  singular: 'capacidad',
  description: 'Capacidades por programación de competencia.',
  queryKey: 'capacidad',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'programacion_competencia_id', label: 'Programación' },
  ],
  fields: [
    {
      name: 'programacion_competencia_id',
      label: 'Programación de competencia',
      type: 'select',
      required: true,
      source: 'programaciones',
    },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 200 },
  ],
  selectSources: {
    programaciones: { resource: 'programacion-competencia', labelField: 'id' },
  },
}
