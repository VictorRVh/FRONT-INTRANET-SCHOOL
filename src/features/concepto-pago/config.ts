import type { CrudConfig } from '@/features/crud/types'

export const conceptoPagoConfig: CrudConfig = {
  resource: 'concepto-pago',
  ruta: '/concepto-pago',
  title: 'Conceptos de Pago',
  singular: 'concepto de pago',
  description: 'Conceptos de cobro de la institución.',
  queryKey: 'concepto-pago',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'tipo', label: 'Tipo' },
    { key: 'frecuencia', label: 'Frecuencia' },
    { key: 'activo', label: 'Activo', kind: 'boolean' },
  ],
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 150 },
    { name: 'tipo', label: 'Tipo', type: 'text', maxLength: 30, placeholder: 'ej. matrícula' },
    { name: 'frecuencia', label: 'Frecuencia', type: 'text', maxLength: 30, placeholder: 'ej. mensual' },
    { name: 'activo', label: 'Activo', type: 'checkbox' },
  ],
}
