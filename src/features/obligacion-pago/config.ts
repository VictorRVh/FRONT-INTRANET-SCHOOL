import type { CrudConfig } from '@/features/crud/types'

export const obligacionPagoConfig: CrudConfig = {
  resource: 'obligacion-pago',
  ruta: '/obligacion-pago',
  title: 'Obligaciones de Pago',
  singular: 'obligación de pago',
  description: 'Obligaciones de pago por estudiante.',
  queryKey: 'obligacion-pago',
  columns: [
    { key: 'estudiante_id', label: 'Estudiante' },
    { key: 'concepto_pago_id', label: 'Concepto' },
    { key: 'periodo', label: 'Periodo' },
    { key: 'fecha_vencimiento', label: 'Vencimiento', kind: 'date' },
    { key: 'monto', label: 'Monto', numeric: true },
    { key: 'descuento', label: 'Descuento', numeric: true },
    { key: 'estado', label: 'Estado' },
  ],
  fields: [
    {
      name: 'estudiante_id',
      label: 'Estudiante',
      type: 'select',
      required: true,
      source: 'estudiantes',
    },
    { name: 'matricula_id', label: 'Matrícula', type: 'select', source: 'matriculas' },
    {
      name: 'concepto_pago_id',
      label: 'Concepto de pago',
      type: 'select',
      required: true,
      source: 'conceptos',
    },
    { name: 'periodo', label: 'Periodo', type: 'text', maxLength: 30, placeholder: 'ej. 2026-01' },
    { name: 'fecha_vencimiento', label: 'Fecha de vencimiento', type: 'date' },
    { name: 'monto', label: 'Monto', type: 'number', required: true },
    { name: 'descuento', label: 'Descuento', type: 'number' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. pendiente' },
  ],
  selectSources: {
    estudiantes: { resource: 'estudiante', labelField: ['nombres', 'apellidos'] },
    matriculas: { resource: 'matricula', labelField: 'id' },
    conceptos: { resource: 'concepto-pago', labelField: 'nombre' },
  },
}
