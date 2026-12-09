import type { CrudConfig } from '@/features/crud/types'

export const periodoConfig: CrudConfig = {
  resource: 'periodo',
  ruta: '/periodo',
  title: 'Periodos',
  singular: 'periodo',
  queryKey: 'periodo',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  /** El alta de periodos solo existe al crear el año lectivo (los genera solo). */
  hideCreate: true,
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'fecha_inicio', label: 'Inicio', kind: 'date' },
    { key: 'fecha_fin', label: 'Fin', kind: 'date' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    {
      name: 'anio_lectivo_id',
      label: 'Año lectivo',
      type: 'select',
      required: true,
      source: 'anios',
      hideInForm: true,
    },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 100 },
    { name: 'fecha_inicio', label: 'Fecha de inicio', type: 'date', required: true },
    { name: 'fecha_fin', label: 'Fecha de fin', type: 'date', required: true },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    anios: { resource: 'anio-lectivo', labelField: 'nombre' },
  },
}
