import type { CrudConfig } from '@/features/crud/types'

export const historialMatriculaConfig: CrudConfig = {
  resource: 'historial-matricula',
  ruta: '/historial-matricula',
  title: 'Historial de Matrículas',
  singular: 'movimiento de matrícula',
  description: 'Movimientos y cambios sobre las matrículas.',
  queryKey: 'historial-matricula',
  searchField: 'motivo',
  searchPlaceholder: 'Buscar por motivo…',
  columns: [
    { key: 'matricula_id', label: 'Matrícula' },
    { key: 'tipo_movimiento_id', label: 'Tipo' },
    { key: 'fecha_movimiento', label: 'Fecha', kind: 'date' },
    { key: 'motivo', label: 'Motivo' },
    { key: 'aula_origen_id', label: 'Aula origen' },
    { key: 'aula_destino_id', label: 'Aula destino' },
  ],
  fields: [
    { name: 'matricula_id', label: 'Matrícula', type: 'select', required: true, source: 'matriculas' },
    {
      name: 'tipo_movimiento_id',
      label: 'Tipo de movimiento',
      type: 'select',
      required: true,
      source: 'tipos',
    },
    { name: 'fecha_movimiento', label: 'Fecha del movimiento', type: 'date' },
    { name: 'aula_origen_id', label: 'Aula origen', type: 'select', source: 'aulas' },
    { name: 'aula_destino_id', label: 'Aula destino', type: 'select', source: 'aulas' },
    { name: 'motivo', label: 'Motivo', type: 'text', maxLength: 200 },
    { name: 'observacion', label: 'Observación', type: 'text', maxLength: 200 },
    { name: 'documento_referencia', label: 'Documento de referencia', type: 'text', maxLength: 255 },
  ],
  selectSources: {
    matriculas: { resource: 'matricula', labelField: 'id' },
    tipos: { resource: 'tipo-movimiento-matricula', labelField: 'nombre' },
    aulas: { resource: 'aula', labelField: 'nombre' },
  },
}
