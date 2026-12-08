import type { CrudConfig } from '@/features/crud/types'

export const horarioDetalleConfig: CrudConfig = {
  resource: 'horario-detalle',
  ruta: '/horario-detalle',
  title: 'Detalle de Horarios',
  singular: 'detalle de horario',
  description: 'Asignación de grupo por día y bloque.',
  queryKey: 'horario-detalle',
  columns: [
    { key: 'horario_id', label: 'Horario' },
    { key: 'grupo_id', label: 'Grupo' },
    { key: 'dia_semana_id', label: 'Día' },
    { key: 'bloque_horario_id', label: 'Bloque' },
    { key: 'observacion', label: 'Observación' },
  ],
  fields: [
    { name: 'horario_id', label: 'Horario', type: 'select', required: true, source: 'horarios' },
    { name: 'grupo_id', label: 'Grupo', type: 'select', required: true, source: 'grupos' },
    { name: 'dia_semana_id', label: 'Día', type: 'select', required: true, source: 'dias' },
    {
      name: 'bloque_horario_id',
      label: 'Bloque',
      type: 'select',
      required: true,
      source: 'bloques',
    },
    { name: 'observacion', label: 'Observación', type: 'text', maxLength: 200 },
  ],
  selectSources: {
    horarios: { resource: 'horario', labelField: 'id' },
    grupos: { resource: 'grupo', labelField: 'id' },
    dias: { resource: 'dia-semana', labelField: 'nombre' },
    bloques: { resource: 'bloque-horario', labelField: 'nombre' },
  },
}
