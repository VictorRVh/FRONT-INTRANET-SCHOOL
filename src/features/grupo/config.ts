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
      parts: ['docente.nombres', 'docente.apellido_paterno', 'docente.apellido_materno'],
    },
    { key: 'estado', label: 'Estado', kind: 'badge' },
  ],
  fields: [
    { name: 'aula_id', label: 'Aula', type: 'select', required: true, source: 'aulas' },
    { name: 'curso_id', label: 'Curso', type: 'select', required: true, source: 'cursos' },
    { name: 'docente_id', label: 'Docente', type: 'select', required: true, source: 'docentes' },
  ],
  selectSources: {
    aulas: { resource: 'aula', labelField: 'nombre' },
    cursos: {
      resource: 'curso',
      labelField: ['area_academica.grado.nombre', 'area_academica.nombre', 'nombre'],
      sort: 'nombre',
    },
    docentes: {
      resource: 'usuario',
      labelField: ['nombres', 'apellido_paterno', 'apellido_materno'],
      sort: 'nombres',
      fields: [{ field: 'rol_id', value: 7 }],
    },
  },
}
