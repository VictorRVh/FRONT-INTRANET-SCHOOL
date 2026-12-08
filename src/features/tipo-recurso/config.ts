import type { CrudConfig } from '@/features/crud/types'

export const tipoRecursoConfig: CrudConfig = {
  resource: 'tipo-recurso',
  ruta: '/tipo-recurso',
  title: 'Tipos de Recurso',
  singular: 'tipo de recurso',
  description: 'Tipos de recursos del aula virtual.',
  queryKey: 'tipo-recurso',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 100 },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
}
