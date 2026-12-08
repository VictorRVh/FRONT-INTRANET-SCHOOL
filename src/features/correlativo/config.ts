import type { CrudConfig } from '@/features/crud/types'

export const correlativoConfig: CrudConfig = {
  resource: 'correlativo',
  ruta: '/correlativo',
  title: 'Correlativos',
  singular: 'correlativo',
  description: 'Correlativos de documentos por serie.',
  queryKey: 'correlativo',
  searchField: 'tipo_documento',
  searchPlaceholder: 'Buscar por tipo de documento…',
  columns: [
    { key: 'tipo_documento', label: 'Tipo de documento' },
    { key: 'serie', label: 'Serie' },
    { key: 'correlativo_actual', label: 'Correlativo actual' },
    { key: 'activo', label: 'Activo', kind: 'boolean' },
  ],
  fields: [
    {
      name: 'tipo_documento',
      label: 'Tipo de documento',
      type: 'text',
      required: true,
      maxLength: 20,
      placeholder: 'ej. boleta',
    },
    { name: 'serie', label: 'Serie', type: 'text', required: true, maxLength: 10, placeholder: 'ej. B001' },
    { name: 'correlativo_actual', label: 'Correlativo actual', type: 'number' },
    { name: 'activo', label: 'Activo', type: 'checkbox' },
  ],
}
