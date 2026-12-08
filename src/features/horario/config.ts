import type { CrudConfig } from '@/features/crud/types'

export const horarioConfig: CrudConfig = {
  resource: 'horario',
  ruta: '/horario',
  title: 'Horarios',
  singular: 'horario',
  description: 'Horarios por año lectivo y aula.',
  queryKey: 'horario',
  columns: [
    { key: 'aula_id', label: 'Aula' },
    { key: 'anio_lectivo_id', label: 'Año lectivo' },
    { key: 'tipo', label: 'Tipo' },
    { key: 'estado', label: 'Estado' },
    { key: 'fecha_generacion', label: 'Generado', kind: 'date' },
  ],
  fields: [
    {
      name: 'anio_lectivo_id',
      label: 'Año lectivo',
      type: 'select',
      required: true,
      source: 'anios',
    },
    { name: 'aula_id', label: 'Aula', type: 'select', required: true, source: 'aulas' },
    { name: 'tipo', label: 'Tipo', type: 'text', maxLength: 20, placeholder: 'ej. manual' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. borrador' },
    { name: 'fecha_generacion', label: 'Fecha de generación', type: 'date' },
  ],
  selectSources: {
    anios: { resource: 'anio-lectivo', labelField: 'nombre' },
    aulas: { resource: 'aula', labelField: 'nombre' },
  },
}
