import type { CrudConfig } from '@/features/crud/types'

export const cursoConfig: CrudConfig = {
  resource: 'curso',
  ruta: '/curso',
  title: 'Cursos',
  singular: 'curso',
  description: 'Cursos que dividen un área académica.',
  queryKey: 'curso',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre.',
  columns: [
    {
      key: 'area_academica_id',
      label: 'Área académica',
      kind: 'relation',
      path: 'area_academica.nombre',
    },
    {
      key: 'grado_id',
      label: 'Grado',
      kind: 'relation',
      path: 'area_academica.grado.nombre',
    },
    { key: 'nombre', label: 'Curso' },
    { key: 'horas_semanales', label: 'Horas', numeric: true },
    { key: 'codigo', label: 'Código' },
    { key: 'activo', label: 'Estado', kind: 'boolean', booleanLabels: ['Inactivo', 'Activo'] },
  ],
  filters: [
    {
      field: 'activo',
      label: 'Estado',
      defaultValue: 'todos',
      options: [
        { value: '1', label: 'Activos' },
        { value: '0', label: 'Inactivos' },
        { value: 'todos', label: 'Todos' },
      ],
    },
  ],
  fields: [
    // Nivel y grado son controles del formulario: filtran las áreas académicas.
    { name: 'nivel_id', label: 'Nivel', type: 'select', required: true, source: 'niveles', virtual: true },
    {
      name: 'grado_id',
      label: 'Grado',
      type: 'select',
      required: true,
      source: 'grados',
      virtual: true,
      filterBy: { field: 'nivel_id', formField: 'nivel_id' },
    },
    {
      name: 'area_academica_id',
      label: 'Área académica',
      type: 'select',
      required: true,
      source: 'areasAcademicas',
      filterBy: { field: 'grado_id', formField: 'grado_id' },
    },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 255 },
    {
      name: 'horas_semanales',
      label: 'Horas semanales',
      type: 'number',
      min: 0,
      max: 60,
      defaultValue: 0,
    },
    { name: 'codigo', label: 'Código', type: 'text', maxLength: 50, placeholder: 'ej. MAT' },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    {
      name: 'activo',
      label: 'Estado',
      type: 'select',
      defaultValue: '1',
      options: [
        { value: '1', label: 'Activo' },
        { value: '0', label: 'Inactivo' },
      ],
    },
  ],
  selectSources: {
    niveles: { resource: 'nivel', labelField: 'nombre', sort: 'orden' },
    grados: { resource: 'grado', labelField: ['nombre', 'nivel.nombre'], sort: 'orden' },
    areasAcademicas: {
      resource: 'area-academica',
      labelField: ['grado.nombre', 'nombre'],
      sort: 'nombre',
    },
  },
  beforeSubmit: (payload) => ({
    ...payload,
    activo: payload.activo === true || payload.activo === '1' || payload.activo === 1,
  }),
}
