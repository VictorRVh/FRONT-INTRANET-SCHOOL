import type { CrudConfig } from '@/features/crud/types'

export const sesionVirtualConfig: CrudConfig = {
  resource: 'sesion-virtual',
  ruta: '/sesion-virtual',
  title: 'Sesiones Virtuales',
  singular: 'sesión virtual',
  description: 'Sesiones virtuales vinculadas a un recurso.',
  queryKey: 'sesion-virtual',
  columns: [
    { key: 'recurso_id', label: 'Recurso' },
    { key: 'url', label: 'URL' },
    { key: 'fecha_inicio', label: 'Inicio', kind: 'date' },
    { key: 'fecha_fin', label: 'Fin', kind: 'date' },
    { key: 'estado', label: 'Estado' },
  ],
  fields: [
    { name: 'recurso_id', label: 'Recurso', type: 'select', required: true, source: 'recursos' },
    { name: 'url', label: 'URL', type: 'text', required: true, maxLength: 500, placeholder: 'https://…' },
    { name: 'fecha_inicio', label: 'Fecha de inicio', type: 'date' },
    { name: 'fecha_fin', label: 'Fecha de fin', type: 'date' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, placeholder: 'ej. programada' },
  ],
  selectSources: {
    recursos: { resource: 'recurso', labelField: 'nombre' },
  },
}
