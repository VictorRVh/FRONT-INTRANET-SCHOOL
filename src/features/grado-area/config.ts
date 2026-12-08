import type { CrudConfig } from '@/features/crud/types'

export const gradoAreaConfig: CrudConfig = {
  resource: 'grado-area',
  ruta: '/grado-area',
  title: 'Grados',
  singular: 'grado',
  description: 'Grados por nivel educativo.',
  queryKey: 'grado-area',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'nivel_id', label: 'Nivel', kind: 'relation', path: 'nivel.nombre' },
    { key: 'orden', label: 'Orden' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'nivel_id', label: 'Nivel', type: 'select', required: true, source: 'niveles' },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 100 },
    { name: 'orden', label: 'Orden', type: 'number' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    niveles: { resource: 'nivel', labelField: 'nombre' },
  },
}
