import type { CrudConfig } from '@/features/crud/types'

export const comprobantePagoConfig: CrudConfig = {
  resource: 'comprobante-pago',
  ruta: '/comprobante-pago',
  title: 'Comprobantes',
  singular: 'comprobante de pago',
  description: 'Comprobantes de pago emitidos.',
  queryKey: 'comprobante-pago',
  columns: [
    { key: 'serie', label: 'Serie' },
    { key: 'correlativo', label: 'Correlativo' },
    { key: 'tipo_documento', label: 'Tipo' },
    { key: 'fecha_emision', label: 'Emisión', kind: 'date' },
    { key: 'total', label: 'Total', numeric: true },
    { key: 'estado', label: 'Estado' },
    { key: 'cliente_id', label: 'Cliente' },
    { key: 'pago_id', label: 'Pago' },
  ],
  fields: [
    { name: 'pago_id', label: 'Pago', type: 'select', required: true, source: 'pagos' },
    { name: 'cliente_id', label: 'Cliente', type: 'select', source: 'clientes' },
    { name: 'tipo_documento', label: 'Tipo de documento', type: 'text', maxLength: 20, placeholder: 'ej. boleta' },
    { name: 'serie', label: 'Serie', type: 'text', maxLength: 10, placeholder: 'ej. B001' },
    { name: 'correlativo', label: 'Correlativo', type: 'text', maxLength: 20, placeholder: 'ej. 000123' },
    { name: 'fecha_emision', label: 'Fecha de emisión', type: 'date' },
    { name: 'subtotal', label: 'Subtotal', type: 'number' },
    { name: 'descuento', label: 'Descuento', type: 'number' },
    { name: 'total', label: 'Total', type: 'number', required: true },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. emitido' },
    { name: 'observacion', label: 'Observación', type: 'textarea' },
    { name: 'ruta_pdf', label: 'Ruta PDF', type: 'text', maxLength: 500, placeholder: 'https://…' },
  ],
  selectSources: {
    pagos: { resource: 'pago', labelField: 'id' },
    clientes: { resource: 'cliente', labelField: 'nombres_razon_social' },
  },
}
