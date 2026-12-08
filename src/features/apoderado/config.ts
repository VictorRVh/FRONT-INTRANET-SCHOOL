import type { CrudConfig } from '@/features/crud/types'

export const apoderadoConfig: CrudConfig = {
  resource: 'apoderado',
  ruta: '/apoderado',
  title: 'Apoderados',
  singular: 'apoderado',
  description: 'Apoderados de los estudiantes.',
  queryKey: 'apoderado',
  searchField: 'nombres',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombres', label: 'Nombre', parts: ['nombres', 'apellidos'] },
    { key: 'dni', label: 'DNI' },
    { key: 'ocupacion', label: 'Ocupación' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    {
      name: 'usuario_id',
      label: 'Cuenta de usuario (opcional)',
      type: 'select',
      source: 'usuarios',
    },
    { name: 'nombres', label: 'Nombres', type: 'text', required: true, maxLength: 100 },
    { name: 'apellidos', label: 'Apellidos', type: 'text', required: true, maxLength: 100 },
    { name: 'dni', label: 'DNI', type: 'text', maxLength: 20, placeholder: 'ej. 12345678' },
    { name: 'ocupacion', label: 'Ocupación', type: 'text', maxLength: 150 },
    { name: 'direccion', label: 'Dirección', type: 'text', maxLength: 255 },
    { name: 'telefono', label: 'Teléfono', type: 'text', maxLength: 20 },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    usuarios: { resource: 'usuario', labelField: ['nombres', 'apellidos'] },
  },
}
