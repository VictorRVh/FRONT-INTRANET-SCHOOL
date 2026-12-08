import type { CrudConfig } from '@/features/crud/types'

export const nivelConfig: CrudConfig = {
  resource: 'nivel',
  ruta: '/nivel',
  title: 'Niveles',
  singular: 'nivel',
  description: 'Niveles educativos (primaria, secundaria…).',
  queryKey: 'nivel',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'orden', label: 'Orden' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 100 },
    { name: 'orden', label: 'Orden', type: 'number' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
}
