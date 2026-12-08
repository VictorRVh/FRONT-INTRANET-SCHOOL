import type { CrudConfig } from '@/features/crud/types'

export const seccionConfig: CrudConfig = {
  resource: 'seccion',
  ruta: '/seccion',
  title: 'Secciones',
  singular: 'sección',
  description: 'Secciones dentro de cada grado.',
  queryKey: 'seccion',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 50 },
    { name: 'orden', label: 'Orden', type: 'number' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
}
