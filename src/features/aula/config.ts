import type { CrudConfig } from '@/features/crud/types'

export const aulaConfig: CrudConfig = {
  resource: 'aula',
  ruta: '/aula',
  title: 'Aulas',
  singular: 'aula',
  queryKey: 'aula',
  perPage: 100,
  columns: [
    { key: 'anio', label: 'Año', kind: 'relation', path: 'anio_lectivo.nombre' },
    { key: 'nivel', label: 'Nivel', kind: 'relation', path: 'grado.nivel.nombre' },
    { key: 'grado', label: 'Grado', kind: 'relation', path: 'grado.nombre' },
    { key: 'seccion', label: 'Sección', kind: 'relation', path: 'seccion.nombre' },
    { key: 'turno', label: 'Turno', kind: 'badge' },
    { key: 'vacantes', label: 'Vacantes' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'anio_lectivo_id', label: 'Año lectivo', type: 'select', required: true, source: 'anios' },
    { name: 'nivel_id', label: 'Nivel', type: 'select', source: 'niveles' },
    {
      name: 'grado_id',
      label: 'Grado',
      type: 'select',
      required: true,
      source: 'grados',
      filterBy: { field: 'nivel_id', formField: 'nivel_id' },
    },
    { name: 'seccion_id', label: 'Sección', type: 'select', required: true, source: 'secciones' },
    {
      name: 'turno',
      label: 'Turno',
      type: 'select',
      defaultValue: 'Mañana',
      options: [
        { value: 'Mañana', label: 'Mañana' },
        { value: 'Tarde', label: 'Tarde' },
      ],
    },
    { name: 'vacantes', label: 'Vacantes', type: 'number', min: 1 },
    {
      name: 'nombre',
      label: 'Nombre (opcional)',
      type: 'text',
      maxLength: 100,
      placeholder: 'Ej. Aula 1ro A',
    },
    { name: 'asesor_id', label: 'Asesor', type: 'select', source: 'docentes' },
    { name: 'co_asesor_id', label: 'Co-asesor', type: 'select', source: 'docentes' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    anios: { resource: 'anio-lectivo', labelField: 'nombre' },
    niveles: { resource: 'nivel', labelField: 'nombre' },
    grados: { resource: 'grado', labelField: ['nombre', 'nivel.nombre'], sort: 'orden' },
    secciones: { resource: 'seccion', labelField: 'nombre' },
    docentes: {
      resource: 'usuario',
      labelField: ['nombres', 'apellido_paterno', 'apellido_materno'],
      sort: 'nombres',
      fields: [{ field: 'rol_id', value: 7 }],
    },
  },
  /** El nombre es opcional; si no se escribe, se genera uno para no dejarlo vacío. */
  beforeSubmit: (payload) =>
    payload.nombre
      ? payload
      : { ...payload, nombre: `Aula ${Date.now().toString(36)}` },
}
