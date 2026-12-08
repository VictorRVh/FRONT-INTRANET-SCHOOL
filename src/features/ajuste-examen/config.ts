import type { CrudConfig } from '@/features/crud/types'

export const ajusteExamenConfig: CrudConfig = {
  resource: 'ajuste-examen',
  ruta: '/ajuste-examen',
  title: 'Ajustes de Examen',
  singular: 'ajuste de examen',
  description: 'Ajustes de valores sobre exámenes.',
  queryKey: 'ajuste-examen',
  searchField: 'motivo',
  searchPlaceholder: 'Buscar por motivo…',
  columns: [
    { key: 'tipo_ajuste', label: 'Tipo' },
    { key: 'examen_id', label: 'Examen' },
    { key: 'docente_id', label: 'Docente' },
    { key: 'valor_anterior', label: 'Valor anterior' },
    { key: 'valor_nuevo', label: 'Valor nuevo' },
    { key: 'motivo', label: 'Motivo' },
  ],
  fields: [
    { name: 'examen_id', label: 'Examen', type: 'select', required: true, source: 'examenes' },
    { name: 'docente_id', label: 'Docente', type: 'select', required: true, source: 'docentes' },
    {
      name: 'tipo_ajuste',
      label: 'Tipo de ajuste',
      type: 'text',
      required: true,
      maxLength: 50,
      placeholder: 'ej. nota máxima',
    },
    { name: 'valor_anterior', label: 'Valor anterior', type: 'number' },
    { name: 'valor_nuevo', label: 'Valor nuevo', type: 'number' },
    { name: 'motivo', label: 'Motivo', type: 'text', maxLength: 200 },
  ],
  selectSources: {
    examenes: { resource: 'examen', labelField: 'titulo' },
    docentes: { resource: 'docente', labelField: ['nombres', 'apellidos'] },
  },
}
