import type { CrudConfig } from '@/features/crud/types'

export const detalleComprobanteConfig: CrudConfig = {
  resource: 'detalle-comprobante',
  ruta: '/detalle-comprobante',
  title: 'Detalles de Comprobante',
  singular: 'detalle de comprobante',
  description: 'Líneas de detalle de los comprobantes.',
  queryKey: 'detalle-comprobante',
  searchField: 'descripcion',
  searchPlaceholder: 'Buscar por descripción…',
  columns: [
    { key: 'descripcion', label: 'Descripción' },
    { key: 'comprobante_id', label: 'Comprobante' },
    { key: 'cantidad', label: 'Cantidad', numeric: true },
    { key: 'precio_unitario', label: 'P. unitario', numeric: true },
    { key: 'descuento', label: 'Descuento', numeric: true },
    { key: 'importe', label: 'Importe', numeric: true },
    { key: 'aplicacion_pago_id', label: 'Aplicación' },
  ],
  fields: [
    {
      name: 'comprobante_id',
      label: 'Comprobante',
      type: 'select',
      required: true,
      source: 'comprobantes',
    },
    {
      name: 'aplicacion_pago_id',
      label: 'Aplicación de pago',
      type: 'select',
      source: 'aplicaciones',
    },
    { name: 'descripcion', label: 'Descripción', type: 'text', required: true, maxLength: 200 },
    { name: 'cantidad', label: 'Cantidad', type: 'number' },
    { name: 'precio_unitario', label: 'Precio unitario', type: 'number', required: true },
    { name: 'descuento', label: 'Descuento', type: 'number' },
    { name: 'importe', label: 'Importe', type: 'number', required: true },
  ],
  selectSources: {
    comprobantes: { resource: 'comprobante-pago', labelField: 'id' },
    aplicaciones: { resource: 'aplicacion-pago', labelField: 'id' },
  },
}
