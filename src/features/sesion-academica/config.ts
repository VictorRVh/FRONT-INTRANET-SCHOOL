import type { CrudConfig } from '@/features/crud/types'

export const sesionAcademicaConfig: CrudConfig = {
  resource: 'sesion-academica',
  ruta: '/sesion-academica',
  title: 'Sesiones Académicas',
  singular: 'sesión académica',
  description: 'Clases o sesiones programadas por grupo.',
  queryKey: 'sesion-academica',
  columns: [
    { key: 'tema', label: 'Tema' },
    { key: 'fecha', label: 'Fecha', kind: 'date' },
    { key: 'periodo_id', label: 'Periodo' },
    { key: 'grupo_id', label: 'Grupo' },
    { key: 'estado', label: 'Estado' },
  ],
  fields: [
    { name: 'periodo_id', label: 'Periodo', type: 'select', required: true, source: 'periodos' },
    { name: 'grupo_id', label: 'Grupo', type: 'select', required: true, source: 'grupos' },
    { name: 'fecha', label: 'Fecha', type: 'date', required: true },
    { name: 'tema', label: 'Tema', type: 'text', maxLength: 200 },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. programada' },
  ],
  selectSources: {
    periodos: { resource: 'periodo', labelField: 'nombre' },
    grupos: { resource: 'grupo', labelField: 'id' },
  },
}
