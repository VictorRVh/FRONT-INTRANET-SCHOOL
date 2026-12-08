import type { CrudConfig } from '@/features/crud/types'

export const clienteConfig: CrudConfig = {
  resource: 'cliente',
  ruta: '/cliente',
  title: 'Clientes',
  singular: 'cliente',
  description: 'Clientes (para tesorería y cobranzas).',
  queryKey: 'cliente',
  searchField: 'nombres_razon_social',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombres_razon_social', label: 'Nombre / Razón social' },
    { key: 'tipo_documento', label: 'Tipo doc.' },
    { key: 'numero_documento', label: 'N.º doc.' },
    { key: 'apoderado_id', label: 'Apoderado', parts: ['apoderado.nombres', 'apoderado.apellidos'] },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    {
      name: 'usuario_id',
      label: 'Cuenta de usuario (opcional)',
      type: 'select',
      source: 'usuarios',
    },
    { name: 'apoderado_id', label: 'Apoderado (opcional)', type: 'select', source: 'apoderados' },
    { name: 'nombres_razon_social', label: 'Nombre / Razón social', type: 'text', required: true, maxLength: 150 },
    { name: 'tipo_documento', label: 'Tipo de documento', type: 'text', maxLength: 20, placeholder: 'DNI' },
    { name: 'numero_documento', label: 'N.º de documento', type: 'text', maxLength: 20 },
    { name: 'direccion', label: 'Dirección', type: 'text', maxLength: 255 },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    usuarios: { resource: 'usuario', labelField: ['nombres', 'apellidos'] },
    apoderados: { resource: 'apoderado', labelField: ['nombres', 'apellidos'] },
  },
}
