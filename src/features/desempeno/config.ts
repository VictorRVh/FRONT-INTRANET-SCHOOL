import type { CrudConfig } from '@/features/crud/types'

export const desempenoConfig: CrudConfig = {
  resource: 'desempeno',
  ruta: '/desempeno',
  title: 'Desempeños',
  singular: 'desempeño',
  description: 'Desempeños por capacidad.',
  queryKey: 'desempeno',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'capacidad_id', label: 'Capacidad' },
  ],
  fields: [
    { name: 'capacidad_id', label: 'Capacidad', type: 'select', required: true, source: 'capacidades' },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 200 },
  ],
  selectSources: {
    capacidades: { resource: 'capacidad', labelField: 'nombre' },
  },
}
