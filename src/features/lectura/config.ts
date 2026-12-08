import type { CrudConfig } from '@/features/crud/types'

export const lecturaConfig: CrudConfig = {
  resource: 'lectura',
  ruta: '/lectura',
  title: 'Lecturas',
  singular: 'lectura',
  description: 'Lecturas del aula virtual.',
  queryKey: 'lectura',
  searchField: 'titulo',
  searchPlaceholder: 'Buscar por título…',
  columns: [
    { key: 'titulo', label: 'Título' },
    { key: 'recurso_id', label: 'Recurso' },
    { key: 'url_externa', label: 'URL externa' },
  ],
  fields: [
    { name: 'recurso_id', label: 'Recurso', type: 'select', required: true, source: 'recursos' },
    { name: 'titulo', label: 'Título', type: 'text', required: true, maxLength: 200 },
    { name: 'contenido', label: 'Contenido', type: 'textarea' },
    { name: 'url_externa', label: 'URL externa', type: 'text', maxLength: 500, placeholder: 'https://…' },
  ],
  selectSources: {
    recursos: { resource: 'recurso', labelField: 'nombre' },
  },
}
