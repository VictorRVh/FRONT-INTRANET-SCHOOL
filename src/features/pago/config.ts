import type { CrudConfig } from '@/features/crud/types'

export const pagoConfig: CrudConfig = {
  resource: 'pago',
  ruta: '/pago',
  title: 'Pagos',
  singular: 'pago',
  description: 'Registro de pagos y emisión automática de comprobantes.',
  queryKey: 'pago',
  perPage: 12,
  searchField: 'estudiante_nombre_completo',
  searchPlaceholder: 'Buscar estudiante…',
  columns: [
    {
      key: 'estudiante',
      label: 'Estudiante',
      kind: 'relation',
      parts: ['estudiante.nombres', 'estudiante.apellidos'],
    },
    { key: 'codigo_pago', label: 'Código' },
    { key: 'fecha_pago', label: 'Fecha', kind: 'date' },
    { key: 'monto_total', label: 'Monto', kind: 'currency', numeric: true },
    { key: 'medio_pago', label: 'Medio de pago' },
    { key: 'numero_operacion', label: 'N° operación' },
    { key: 'estado', label: 'Estado', kind: 'badge' },
    { key: 'observacion', label: 'Observación' },
  ],
  fields: [
    { name: 'estudiante_id', label: 'Estudiante', type: 'select', required: true, source: 'estudiantes' },
    { name: 'institucion_id', label: 'Institución', type: 'select', required: true, source: 'instituciones' },
    { name: 'fecha_pago', label: 'Fecha de pago', type: 'date' },
    { name: 'monto_total', label: 'Monto total', type: 'number', required: true },
    { name: 'medio_pago', label: 'Medio de pago', type: 'text', maxLength: 30 },
    { name: 'numero_operacion', label: 'N° de operación', type: 'text', maxLength: 60 },
    { name: 'observacion', label: 'Observación', type: 'textarea' },
  ],
  selectSources: {
    estudiantes: { resource: 'estudiante', labelField: ['nombres', 'apellidos'] },
    instituciones: { resource: 'datos-institucion', labelField: 'razon_social' },
  },
}
