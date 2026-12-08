import type { CrudConfig } from '@/features/crud/types'

export const calificacionConfig: CrudConfig = {
  resource: 'calificacion',
  ruta: '/calificacion',
  title: 'Calificaciones',
  singular: 'calificación',
  description: 'Calificaciones por elemento de evaluación.',
  queryKey: 'calificacion',
  columns: [
    { key: 'estudiante_id', label: 'Estudiante' },
    { key: 'elemento_evaluacion_id', label: 'Elemento' },
    { key: 'nota', label: 'Nota' },
    { key: 'observacion', label: 'Observación' },
    { key: 'fecha_registro', label: 'Registro', kind: 'date' },
  ],
  fields: [
    {
      name: 'elemento_evaluacion_id',
      label: 'Elemento de evaluación',
      type: 'select',
      required: true,
      source: 'elementos',
    },
    {
      name: 'estudiante_id',
      label: 'Estudiante',
      type: 'select',
      required: true,
      source: 'estudiantes',
    },
    { name: 'nota', label: 'Nota', type: 'number', required: true },
    { name: 'observacion', label: 'Observación', type: 'text', maxLength: 200 },
    { name: 'fecha_registro', label: 'Fecha de registro', type: 'date' },
  ],
  selectSources: {
    elementos: { resource: 'elemento-evaluacion', labelField: 'nombre' },
    estudiantes: { resource: 'estudiante', labelField: ['nombres', 'apellidos'] },
  },
}
