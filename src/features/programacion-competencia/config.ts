import type { CrudConfig } from '@/features/crud/types'

export const programacionCompetenciaConfig: CrudConfig = {
  resource: 'programacion-competencia',
  ruta: '/programacion-competencia',
  title: 'Programación de Competencias',
  singular: 'programación de competencia',
  description: 'Programación de competencias por grupo y periodo.',
  queryKey: 'programacion-competencia',
  columns: [
    { key: 'competencia_id', label: 'Competencia' },
    { key: 'periodo_id', label: 'Periodo' },
    { key: 'grupo_id', label: 'Grupo' },
    { key: 'orden', label: 'Orden' },
    { key: 'estado', label: 'Estado' },
  ],
  fields: [
    { name: 'periodo_id', label: 'Periodo', type: 'select', required: true, source: 'periodos' },
    { name: 'grupo_id', label: 'Grupo', type: 'select', required: true, source: 'grupos' },
    {
      name: 'competencia_id',
      label: 'Competencia',
      type: 'select',
      required: true,
      source: 'competencias',
    },
    { name: 'orden', label: 'Orden', type: 'number' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. activa' },
  ],
  selectSources: {
    periodos: { resource: 'periodo', labelField: 'nombre' },
    grupos: { resource: 'grupo', labelField: 'id' },
    competencias: { resource: 'competencia', labelField: 'nombre' },
  },
}
