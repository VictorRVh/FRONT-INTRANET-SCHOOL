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
    { key: 'nivel', label: 'Nivel', kind: 'relation', path: 'grado_area.nivel.nombre' },
    { key: 'grado', label: 'Grado', kind: 'relation', path: 'grado_area.nombre' },
    { key: 'seccion', label: 'Sección', kind: 'relation', path: 'seccion.nombre' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'anio_lectivo_id', label: 'Año lectivo', type: 'select', required: true, source: 'anios' },
    { name: 'nivel_id', label: 'Nivel', type: 'select', source: 'niveles', virtual: true },
    {
      name: 'grado_area_id',
      label: 'Grado',
      type: 'select',
      required: true,
      source: 'grados',
      filterBy: { field: 'nivel_id', formField: 'nivel_id' },
    },
    { name: 'seccion_id', label: 'Sección', type: 'select', required: true, source: 'secciones' },
    { name: 'asesor_id', label: 'Asesor', type: 'select', source: 'docentes' },
    { name: 'co_asesor_id', label: 'Co-Asesor', type: 'select', source: 'docentes' },
    { name: 'auxiliar_id', label: 'Auxiliar', type: 'select', source: 'docentes' },
    { name: 'coordinador_id', label: 'Coordinador', type: 'select', source: 'docentes' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    anios: { resource: 'anio-lectivo', labelField: 'nombre' },
    niveles: { resource: 'nivel', labelField: 'nombre' },
    grados: { resource: 'grado-area', labelField: ['nombre', 'nivel.nombre'] },
    secciones: { resource: 'seccion', labelField: 'nombre' },
    docentes: {
      resource: 'usuario',
      labelField: ['nombres', 'apellidos'],
      sort: 'nombres',
      fields: [{ field: 'rol_id', value: 7 }],
    },
  },
  /** El backend exige nombre único: se genera solo, el usuario no lo escribe. */
  beforeSubmit: (payload) =>
    payload.nombre
      ? payload
      : { ...payload, nombre: `Aula ${Date.now().toString(36)}` },
}
