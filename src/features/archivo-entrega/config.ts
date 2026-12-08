import type { CrudConfig } from '@/features/crud/types'

export const archivoEntregaConfig: CrudConfig = {
  resource: 'archivo-entrega',
  ruta: '/archivo-entrega',
  title: 'Archivos de Entrega',
  singular: 'archivo de entrega',
  description: 'Archivos adjuntos de las entregas.',
  queryKey: 'archivo-entrega',
  searchField: 'nombre_archivo',
  searchPlaceholder: 'Buscar por archivo…',
  columns: [
    { key: 'nombre_archivo', label: 'Archivo' },
    { key: 'entrega_tarea_id', label: 'Entrega' },
    { key: 'tipo_mime', label: 'Tipo MIME' },
    { key: 'tamano_bytes', label: 'Tamaño (bytes)' },
  ],
  fields: [
    {
      name: 'entrega_tarea_id',
      label: 'Entrega',
      type: 'select',
      required: true,
      source: 'entregas',
    },
    { name: 'nombre_archivo', label: 'Nombre del archivo', type: 'text', required: true, maxLength: 255 },
    { name: 'ruta_archivo', label: 'Ruta del archivo', type: 'text', required: true, maxLength: 500 },
    { name: 'tipo_mime', label: 'Tipo MIME', type: 'text', maxLength: 100, placeholder: 'ej. application/pdf' },
    { name: 'tamano_bytes', label: 'Tamaño (bytes)', type: 'number' },
  ],
  selectSources: {
    entregas: { resource: 'entrega-tarea', labelField: 'id' },
  },
}
