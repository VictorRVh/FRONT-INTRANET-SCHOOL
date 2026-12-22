import type { CrudConfig } from '@/features/crud/types'

export const cursoConfig: CrudConfig = {
  resource: 'curso',
  ruta: '/curso',
  title: 'Cursos',
  singular: 'curso',
  description: 'Cursos que se dictan en cada grado.',
  queryKey: 'curso',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'grado_id', label: 'Grado', kind: 'relation', path: 'grado.nombre' },
    { key: 'nombre', label: 'Nombre' },
    { key: 'codigo', label: 'Código' },
    { key: 'area_curricular', label: 'Área del curso' },
    { key: 'area_curricular_cneb', label: 'Área CNEB' },
    { key: 'horas_semanales', label: 'Horas semanales', numeric: true },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'grado_id', label: 'Grado', type: 'select', required: true, source: 'grados' },
    {
      name: 'area_curricular_id',
      label: 'Área CNEB',
      type: 'select',
      source: 'areasCurriculares',
    },
    {
      name: 'horas_semanales',
      label: 'Horas semanales',
      type: 'number',
      min: 0,
      max: 60,
      defaultValue: 0,
    },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 100 },
    { name: 'codigo', label: 'Código', type: 'text', maxLength: 50, placeholder: 'ej. MAT' },
    { name: 'area_curricular', label: 'Área del curso', type: 'text', maxLength: 100 },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    {
      name: 'competencias_nombres',
      label: 'Competencias',
      type: 'repeatable',
      maxLength: 255,
      placeholder: 'Ej. Resuelve problemas de cantidad',
      addLabel: 'Agregar competencia',
    },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    grados: { resource: 'grado', labelField: ['nombre', 'nivel.nombre'], sort: 'orden' },
    areasCurriculares: {
      resource: 'area-curricular',
      labelField: ['nivel.nombre', 'nombre'],
      sort: 'nombre',
    },
  },
  beforeSubmit: (payload) => {
    const { competencias_nombres, ...resto } = payload
    return { ...resto, competencias: competencias_nombres }
  },
}
