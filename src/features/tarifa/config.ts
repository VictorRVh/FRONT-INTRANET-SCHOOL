import type { CrudConfig } from '@/features/crud/types'

export const tarifaConfig: CrudConfig = {
  resource: 'tarifa',
  ruta: '/tarifa',
  title: 'Tarifas',
  singular: 'tarifa',
  description: 'Montos por concepto, grado y año lectivo.',
  queryKey: 'tarifa',
  columns: [
    { key: 'concepto_pago_id', label: 'Concepto' },
    { key: 'grado_id', label: 'Grado', kind: 'relation', path: 'grado.nombre' },
    { key: 'anio_lectivo_id', label: 'Año lectivo' },
    { key: 'monto', label: 'Monto', numeric: true },
    { key: 'fecha_vigencia', label: 'Vigencia', kind: 'date' },
  ],
  fields: [
    {
      name: 'concepto_pago_id',
      label: 'Concepto de pago',
      type: 'select',
      required: true,
      source: 'conceptos',
    },
    { name: 'grado_id', label: 'Grado', type: 'select', required: true, source: 'grados' },
    { name: 'anio_lectivo_id', label: 'Año lectivo', type: 'select', required: true, source: 'anios' },
    { name: 'monto', label: 'Monto', type: 'number', required: true },
    { name: 'fecha_vigencia', label: 'Fecha de vigencia', type: 'date', required: true },
  ],
  selectSources: {
    conceptos: { resource: 'concepto-pago', labelField: 'nombre' },
    grados: { resource: 'grado', labelField: 'nombre' },
    anios: { resource: 'anio-lectivo', labelField: 'nombre' },
  },
}
