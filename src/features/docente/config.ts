import type { CrudConfig } from '@/features/crud/types'

export const docenteConfig: CrudConfig = {
  resource: 'docente',
  ruta: '/docente',
  title: 'Docentes',
  singular: 'docente',
  description: 'Personal docente del colegio.',
  queryKey: 'docente',
  searchField: 'nombres',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombres', label: 'Nombre', parts: ['nombres', 'apellidos'] },
    { key: 'dni', label: 'DNI' },
    { key: 'especialidad', label: 'Especialidad' },
    { key: 'colegiatura', label: 'Colegiatura' },
    { key: 'usuario_id', label: 'Cuenta', kind: 'relation', path: 'usuario.email' },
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
    { name: 'colegiatura', label: 'Colegiatura', type: 'text', maxLength: 50 },
    { name: 'especialidad', label: 'Especialidad', type: 'text', maxLength: 150 },
    { name: 'telefono_contacto', label: 'Teléfono de contacto', type: 'text', maxLength: 20 },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    usuarios: { resource: 'usuario', labelField: ['nombres', 'apellidos'] },
  },
}
