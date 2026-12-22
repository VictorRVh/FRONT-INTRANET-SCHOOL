import type { CrudConfig } from '@/features/crud/types'

export const areaCurricularConfig: CrudConfig = {
  resource: 'area-curricular',
  ruta: '/area-curricular',
  title: 'Áreas Curriculares',
  singular: 'área curricular',
  description: 'Catálogo CNEB de áreas curriculares, organizado por nivel.',
  queryKey: 'area-curricular',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'codigo', label: 'Código' },
    { key: 'nivel_id', label: 'Nivel', kind: 'relation', path: 'nivel.nombre' },
    { key: 'orden', label: 'Orden' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'nivel_id', label: 'Nivel', type: 'select', required: true, source: 'niveles' },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 120 },
    { name: 'codigo', label: 'Código', type: 'text', maxLength: 20 },
    { name: 'orden', label: 'Orden', type: 'number' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    niveles: { resource: 'nivel', labelField: 'nombre' },
  },
}
