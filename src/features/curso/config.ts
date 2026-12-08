import type { CrudConfig } from '@/features/crud/types'

export const cursoConfig: CrudConfig = {
  resource: 'curso',
  ruta: '/curso',
  title: 'Cursos',
  singular: 'curso',
  queryKey: 'curso',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'codigo', label: 'Código' },
    { key: 'horas', label: 'Horas' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 100 },
    { name: 'codigo', label: 'Código', type: 'text', maxLength: 50, placeholder: 'ej. MAT' },
    { name: 'horas', label: 'Horas', type: 'number', min: 0, max: 999, placeholder: 'ej. 4' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
}
