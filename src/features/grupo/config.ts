import type { CrudConfig } from '@/features/crud/types'

export const grupoConfig: CrudConfig = {
  resource: 'grupo',
  ruta: '/grupo',
  title: 'Cursos',
  singular: 'curso',
  description: 'Cursos que se dictan en el aula.',
  queryKey: 'grupo',
  columns: [
    {
      key: 'aula_id',
      label: 'Aula',
      kind: 'relation',
      path: 'aula.nombre',
    },
    {
      key: 'curso_id',
      label: 'Curso',
      kind: 'relation',
      path: 'curso.nombre',
    },
    {
      key: 'docente_id',
      label: 'Docente',
      kind: 'relation',
      parts: ['docente.nombres', 'docente.apellidos'],
    },
    { key: 'turno', label: 'Turno', kind: 'badge' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'aula_id', label: 'Aula', type: 'select', required: true, source: 'aulas' },
    { name: 'curso_id', label: 'Curso', type: 'select', required: true, source: 'cursos' },
    {
      name: 'turno',
      label: 'Turno',
      type: 'select',
      options: [
        { value: 'Mañana', label: 'Mañana' },
        { value: 'Tarde', label: 'Tarde' },
      ],
    },
    { name: 'docente_id', label: 'Docente (opcional)', type: 'select', source: 'docentes' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    aulas: { resource: 'aula', labelField: 'nombre' },
    cursos: { resource: 'curso', labelField: 'nombre' },
    docentes: { resource: 'docente', labelField: ['nombres', 'apellidos'] },
  },
}
