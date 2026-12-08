import type { CrudConfig } from '@/features/crud/types'

export const asistenciaDetalleConfig: CrudConfig = {
  resource: 'asistencia-detalle',
  ruta: '/asistencia-detalle',
  title: 'Detalle de Asistencias',
  singular: 'detalle de asistencia',
  description: 'Estado de cada estudiante en una sesión.',
  queryKey: 'asistencia-detalle',
  columns: [
    { key: 'estudiante_id', label: 'Estudiante' },
    { key: 'asistencia_sesion_id', label: 'Sesión' },
    { key: 'estado', label: 'Estado' },
    { key: 'observacion', label: 'Observación' },
  ],
  fields: [
    {
      name: 'asistencia_sesion_id',
      label: 'Sesión de asistencia',
      type: 'select',
      required: true,
      source: 'sesiones',
    },
    {
      name: 'estudiante_id',
      label: 'Estudiante',
      type: 'select',
      required: true,
      source: 'estudiantes',
    },
    { name: 'estado', label: 'Estado', type: 'text', required: true, maxLength: 20, placeholder: 'ej. presente' },
    { name: 'observacion', label: 'Observación', type: 'text', maxLength: 200 },
  ],
  selectSources: {
    sesiones: { resource: 'asistencia-sesion', labelField: 'id' },
    estudiantes: { resource: 'estudiante', labelField: ['nombres', 'apellidos'] },
  },
}
