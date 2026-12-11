import type { CrudConfig } from '@/features/crud/types'

export const egresoConfig: CrudConfig = {
  resource: 'egreso',
  ruta: '/egreso',
  title: 'Egresos',
  singular: 'egreso',
  description: 'Egresos de estudiantes.',
  queryKey: 'egreso',
  columns: [
    { key: 'estudiante_id', label: 'Estudiante' },
    { key: 'nivel_id', label: 'Nivel' },
    { key: 'grado_id', label: 'Grado', kind: 'relation', path: 'grado.nombre' },
    { key: 'anio_lectivo_id', label: 'Año lectivo' },
    { key: 'fecha_egreso', label: 'Fecha', kind: 'date' },
    { key: 'estado', label: 'Estado' },
  ],
  fields: [
    { name: 'estudiante_id', label: 'Estudiante', type: 'select', required: true, source: 'estudiantes' },
    { name: 'nivel_id', label: 'Nivel', type: 'select', required: true, source: 'niveles' },
    { name: 'grado_id', label: 'Grado', type: 'select', required: true, source: 'grados' },
    {
      name: 'anio_lectivo_id',
      label: 'Año lectivo',
      type: 'select',
      required: true,
      source: 'anios',
    },
    { name: 'fecha_egreso', label: 'Fecha de egreso', type: 'date', required: true },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. egresado' },
    { name: 'observacion', label: 'Observación', type: 'text', maxLength: 200 },
  ],
  selectSources: {
    estudiantes: { resource: 'estudiante', labelField: ['nombres', 'apellidos'] },
    niveles: { resource: 'nivel', labelField: 'nombre' },
    grados: { resource: 'grado', labelField: 'nombre' },
    anios: { resource: 'anio-lectivo', labelField: 'nombre' },
  },
}
