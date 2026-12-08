import type { CrudConfig } from '@/features/crud/types'

export const instrumentoEvaluacionConfig: CrudConfig = {
  resource: 'instrumento-evaluacion',
  ruta: '/instrumento-evaluacion',
  title: 'Instrumentos',
  singular: 'instrumento de evaluación',
  description: 'Instrumentos de evaluación por desempeño.',
  queryKey: 'instrumento-evaluacion',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'desempeno_id', label: 'Desempeño' },
  ],
  fields: [
    {
      name: 'desempeno_id',
      label: 'Desempeño',
      type: 'select',
      required: true,
      source: 'desempenos',
    },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 200 },
  ],
  selectSources: {
    desempenos: { resource: 'desempeno', labelField: 'nombre' },
  },
}
