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
    { key: 'area_curricular', label: 'Área' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'grado_id', label: 'Grado', type: 'select', required: true, source: 'grados' },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 100 },
    { name: 'codigo', label: 'Código', type: 'text', maxLength: 50, placeholder: 'ej. MAT' },
    { name: 'area_curricular', label: 'Área curricular', type: 'text', maxLength: 100 },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    grados: { resource: 'grado', labelField: ['nombre', 'nivel.nombre'], sort: 'orden' },
  },
}
