import type { CrudConfig } from '@/features/crud/types'

export const matriculaConfig: CrudConfig = {
  resource: 'matricula',
  ruta: '/matricula',
  title: 'Matrículas',
  singular: 'matrícula',
  description: 'Matrículas de estudiantes por periodo y aula.',
  queryKey: 'matricula',
  searchField: (valor) =>
    /^\d+$/.test(valor.trim()) ? 'estudiante_dni' : 'estudiante_nombre_completo',
  searchPlaceholder: 'Buscar por estudiante o DNI.',
  columns: [
    { key: 'codigo_matricula', label: 'Código' },
    {
      key: 'estudiante',
      label: 'Estudiante',
      kind: 'relation',
      parts: ['estudiante.nombres', 'estudiante.apellidos'],
    },
    { key: 'dni', label: 'DNI', kind: 'relation', path: 'estudiante.dni' },
    { key: 'periodo', label: 'Periodo', kind: 'relation', path: 'periodo.nombre' },
    { key: 'aula', label: 'Aula', kind: 'relation', path: 'aula.nombre' },
    { key: 'grado', label: 'Grado', kind: 'relation', path: 'aula.grado.nombre' },
    { key: 'fecha_matricula', label: 'Fecha', kind: 'date' },
    { key: 'estado', label: 'Estado', kind: 'badge' },
  ],
  fields: [
    {
      name: 'estudiante_id',
      label: 'Estudiante',
      type: 'select',
      required: true,
      source: 'estudiantes',
    },
    { name: 'periodo_id', label: 'Periodo', type: 'select', required: true, source: 'periodos' },
    { name: 'aula_id', label: 'Aula', type: 'select', required: true, source: 'aulas' },
    {
      name: 'fecha_matricula',
      label: 'Fecha de matrícula',
      type: 'date',
      required: true,
      defaultValue: new Date().toISOString().slice(0, 10),
    },
    { name: 'fecha_inicio', label: 'Fecha de inicio', type: 'date' },
    { name: 'fecha_fin', label: 'Fecha de fin', type: 'date' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 30 },
    { name: 'tipo_matricula', label: 'Tipo de matrícula', type: 'text', maxLength: 30 },
    { name: 'observacion', label: 'Observación', type: 'textarea', maxLength: 500 },
  ],
  selectSources: {
    estudiantes: { resource: 'estudiante', labelField: ['nombres', 'apellidos'] },
    periodos: { resource: 'periodo', labelField: 'nombre' },
    aulas: { resource: 'aula', labelField: ['nombre', 'grado.nombre'] },
  },
  /** El alta se realiza con el flujo guiado de búsqueda por DNI. */
  hideCreate: true,
}
