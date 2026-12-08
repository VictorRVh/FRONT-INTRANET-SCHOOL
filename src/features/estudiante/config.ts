import type { CrudConfig } from '@/features/crud/types'

export const estudianteConfig: CrudConfig = {
  resource: 'estudiante',
  ruta: '/estudiante',
  title: 'Estudiantes',
  singular: 'estudiante',
  description: 'Alumnos matriculados.',
  queryKey: 'estudiante',
  searchField: 'nombres',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombres', label: 'Nombre', parts: ['nombres', 'apellidos'] },
    { key: 'dni', label: 'DNI' },
    { key: 'fecha_nacimiento', label: 'Nacimiento', kind: 'date' },
    { key: 'estado', label: 'Estado' },
    { key: 'usuario_id', label: 'Cuenta', kind: 'relation', path: 'usuario.email' },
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
    { name: 'fecha_nacimiento', label: 'Fecha de nacimiento', type: 'date' },
    { name: 'estado', label: 'Estado', type: 'text', maxLength: 20, defaultValue: 'activo' },
  ],
  selectSources: {
    usuarios: { resource: 'usuario', labelField: ['nombres', 'apellidos'] },
  },
}
