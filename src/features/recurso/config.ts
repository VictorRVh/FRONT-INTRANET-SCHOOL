import type { CrudConfig } from '@/features/crud/types'

export const recursoConfig: CrudConfig = {
  resource: 'recurso',
  ruta: '/recurso',
  title: 'Recursos',
  singular: 'recurso',
  description: 'Recursos del aula virtual.',
  queryKey: 'recurso',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'tipo_recurso_id', label: 'Tipo' },
    { key: 'sesion_academica_id', label: 'Sesión' },
    { key: 'url', label: 'URL' },
    { key: 'activo', label: 'Activo', kind: 'boolean' },
  ],
  fields: [
    {
      name: 'tipo_recurso_id',
      label: 'Tipo de recurso',
      type: 'select',
      required: true,
      source: 'tipos',
    },
    {
      name: 'sesion_academica_id',
      label: 'Sesión académica',
      type: 'select',
      source: 'sesiones',
    },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 150 },
    { name: 'url', label: 'URL', type: 'text', maxLength: 500, placeholder: 'https://…' },
    { name: 'archivo', label: 'Archivo', type: 'text', maxLength: 500, placeholder: 'ruta del archivo' },
    { name: 'activo', label: 'Activo', type: 'checkbox' },
  ],
  selectSources: {
    tipos: { resource: 'tipo-recurso', labelField: 'nombre' },
    sesiones: { resource: 'sesion-academica', labelField: 'id' },
  },
}
