import type { CrudConfig } from '@/features/crud/types'

export const datosInstitucionConfig: CrudConfig = {
  resource: 'datos-institucion',
  ruta: '/datos-institucion',
  title: 'Datos de Institución',
  singular: 'dato de institución',
  description: 'Datos generales de la institución educativa.',
  queryKey: 'datos-institucion',
  searchField: 'razon_social',
  searchPlaceholder: 'Buscar por razón social…',
  columns: [
    { key: 'razon_social', label: 'Razón social' },
    { key: 'ruc', label: 'RUC' },
    { key: 'nombre_comercial', label: 'Nombre comercial' },
    { key: 'direccion', label: 'Dirección' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'correo', label: 'Correo' },
    { key: 'activo', label: 'Activo', kind: 'boolean' },
  ],
  fields: [
    { name: 'ruc', label: 'RUC', type: 'text', maxLength: 20 },
    { name: 'razon_social', label: 'Razón social', type: 'text', maxLength: 200 },
    { name: 'nombre_comercial', label: 'Nombre comercial', type: 'text', maxLength: 200 },
    { name: 'codigo_modular', label: 'Código modular', type: 'text', maxLength: 30 },
    { name: 'direccion', label: 'Dirección', type: 'text', maxLength: 300 },
    { name: 'ubigeo', label: 'Ubigeo', type: 'text', maxLength: 20 },
    { name: 'telefono', label: 'Teléfono', type: 'text', maxLength: 30 },
    { name: 'correo', label: 'Correo', type: 'text', maxLength: 150 },
    { name: 'logo_url', label: 'Logo (URL)', type: 'text', maxLength: 500, placeholder: 'https://…' },
    { name: 'activo', label: 'Activo', type: 'checkbox' },
  ],
}
