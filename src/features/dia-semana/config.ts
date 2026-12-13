import type { CrudConfig } from '@/features/crud/types'

export const diaSemanaConfig: CrudConfig = {
  resource: 'dia-semana',
  ruta: '/dia-semana',
  title: 'Días de la Semana',
  singular: 'día',
  description: 'Días utilizados en los horarios.',
  queryKey: 'dia-semana',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'orden', label: 'Orden' },
    { key: 'laborable', label: 'Laborable', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 30 },
    { name: 'orden', label: 'Orden', type: 'number' },
    { name: 'laborable', label: 'Laborable', type: 'checkbox', defaultValue: true },
  ],
}
