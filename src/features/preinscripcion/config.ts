import type { CrudConfig } from '@/features/crud/types'

export const preinscripcionConfig: CrudConfig = {
  resource: 'preinscripcion',
  ruta: '/preinscripcion',
  title: 'Preinscripciones',
  singular: 'preinscripción',
  description: 'Registro previo de estudiantes antes de la matrícula.',
  queryKey: 'preinscripcion',
  initialSort: 'id',
  initialDirection: 'desc',
  columns: [
    { key: 'estudiante', label: 'Estudiante', kind: 'text', parts: ['nombres', 'apellidos'] },
    { key: 'dni', label: 'DNI' },
    { key: 'apoderado', label: 'Apoderado', kind: 'text', parts: ['apoderado_nombres', 'apoderado_apellidos'] },
    { key: 'apoderado_telefono', label: 'Tel. apoderado' },
    { key: 'estado', label: 'Estado', kind: 'badge' },
    { key: 'fecha_nacimiento', label: 'F. Nacimiento', kind: 'date' },
  ],
  fields: [
    { name: 'nombres', label: 'Nombres', type: 'text', required: true, maxLength: 100 },
    { name: 'apellidos', label: 'Apellidos', type: 'text', required: true, maxLength: 100 },
    { name: 'dni', label: 'DNI', type: 'text', required: true, maxLength: 20 },
    { name: 'fecha_nacimiento', label: 'Fecha de nacimiento', type: 'date' },
    {
      name: 'sexo',
      label: 'Sexo',
      type: 'select',
      options: [
        { value: 'Femenino', label: 'Femenino' },
        { value: 'Masculino', label: 'Masculino' },
      ],
    },
    { name: 'direccion', label: 'Dirección', type: 'text', maxLength: 150 },
    { name: 'telefono', label: 'Teléfono', type: 'text', maxLength: 20 },
    { name: 'apoderado_nombres', label: 'Nombres del apoderado', type: 'text', required: true, maxLength: 100 },
    { name: 'apoderado_apellidos', label: 'Apellidos del apoderado', type: 'text', required: true, maxLength: 100 },
    { name: 'apoderado_dni', label: 'DNI del apoderado', type: 'text', maxLength: 20 },
    { name: 'apoderado_telefono', label: 'Teléfono del apoderado', type: 'text', maxLength: 20 },
    {
      name: 'parentesco',
      label: 'Parentesco',
      type: 'select',
      options: [
        { value: 'Madre', label: 'Madre' },
        { value: 'Padre', label: 'Padre' },
        { value: 'Abuelo/a', label: 'Abuelo/a' },
        { value: 'Hermano/a', label: 'Hermano/a' },
        { value: 'Tutor', label: 'Tutor' },
        { value: 'Otro', label: 'Otro' },
      ],
    },
    {
      name: 'situacion_economica',
      label: 'Ficha socioeconómica',
      type: 'textarea',
      placeholder: 'Situación económica, ocupación del apoderado, observaciones…',
    },
  ],
  filters: [
    {
      field: 'estado',
      label: 'Estado',
      options: [
        { value: 'Pendiente', label: 'Pendiente' },
        { value: 'Generada', label: 'Generada' },
      ],
    },
  ],
}
