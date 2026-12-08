import type { CrudConfig } from '@/features/crud/types'

export const asistenciaSesionConfig: CrudConfig = {
  resource: 'asistencia-sesion',
  ruta: '/asistencia-sesion',
  title: 'Asistencias',
  singular: 'asistencia',
  description: 'Registro de asistencia por fecha y detalle de horario.',
  queryKey: 'asistencia-sesion',
  columns: [
    { key: 'fecha', label: 'Fecha', kind: 'date' },
    { key: 'horario_detalle_id', label: 'Detalle de horario' },
    { key: 'estado', label: 'Estado' },
    { key: 'fecha_registro', label: 'Registrado', kind: 'date' },
  ],
  fields: [
    {
      name: 'horario_detalle_id',
      label: 'Detalle de horario',
      type: 'select',
      required: true,
      source: 'detalles',
    },
    { name: 'fecha', label: 'Fecha', type: 'date', required: true },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. tomada' },
    { name: 'fecha_registro', label: 'Fecha de registro', type: 'date' },
  ],
  selectSources: {
    detalles: { resource: 'horario-detalle', labelField: 'id' },
  },
}
