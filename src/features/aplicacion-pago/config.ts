import type { CrudConfig } from '@/features/crud/types'

export const aplicacionPagoConfig: CrudConfig = {
  resource: 'aplicacion-pago',
  ruta: '/aplicacion-pago',
  title: 'Aplicaciones de Pago',
  singular: 'aplicación de pago',
  description: 'Aplicación de pagos a obligaciones.',
  queryKey: 'aplicacion-pago',
  columns: [
    { key: 'pago_id', label: 'Pago' },
    { key: 'obligacion_pago_id', label: 'Obligación' },
    { key: 'monto_aplicado', label: 'Monto aplicado', numeric: true },
  ],
  fields: [
    { name: 'pago_id', label: 'Pago', type: 'select', required: true, source: 'pagos' },
    {
      name: 'obligacion_pago_id',
      label: 'Obligación de pago',
      type: 'select',
      required: true,
      source: 'obligaciones',
    },
    { name: 'monto_aplicado', label: 'Monto aplicado', type: 'number', required: true },
  ],
  selectSources: {
    pagos: { resource: 'pago', labelField: 'id' },
    obligaciones: { resource: 'obligacion-pago', labelField: 'id' },
  },
}
