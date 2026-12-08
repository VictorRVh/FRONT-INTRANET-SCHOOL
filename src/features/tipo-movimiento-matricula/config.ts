import type { CrudConfig } from '@/features/crud/types'

export const tipoMovimientoMatriculaConfig: CrudConfig = {
  resource: 'tipo-movimiento-matricula',
  ruta: '/tipo-movimiento-matricula',
  title: 'Tipos de Movimiento',
  singular: 'tipo de movimiento',
  description: 'Tipos de movimiento para el historial de matrículas.',
  queryKey: 'tipo-movimiento-matricula',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'descripcion', label: 'Descripción' },
  ],
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 100 },
    { name: 'descripcion', label: 'Descripción', type: 'text', maxLength: 200 },
  ],
}
