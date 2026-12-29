import type { CrudConfig } from '@/features/crud/types'

export const bloqueHorarioConfig: CrudConfig = {
  resource: 'bloque-horario',
  ruta: '/bloque-horario',
  title: 'Bloques de Horario',
  singular: 'bloque de horario',
  description: 'Bloques de tiempo para armar horarios.',
  queryKey: 'bloque-horario',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre…',
  columns: [
    { key: 'nombre', label: 'Nombre' },
    { key: 'hora_inicio', label: 'Inicio' },
    { key: 'hora_fin', label: 'Fin' },
    { key: 'nivel', label: 'Nivel' },
    { key: 'tipo', label: 'Tipo' },
    { key: 'orden', label: 'Orden' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, maxLength: 50 },
    { name: 'hora_inicio', label: 'Hora de inicio', type: 'text', required: true, maxLength: 8, placeholder: '08:00' },
    { name: 'hora_fin', label: 'Hora de fin', type: 'text', required: true, maxLength: 8, placeholder: '08:45' },
    { name: 'nivel', label: 'Nivel', type: 'select', source: 'niveles' },
    {
      name: 'tipo',
      label: 'Tipo',
      type: 'select',
      required: true,
      defaultValue: 'clase',
      options: [
        { value: 'clase', label: 'Clase' },
        { value: 'receso', label: 'Receso' },
      ],
    },
    { name: 'orden', label: 'Orden', type: 'number' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  selectSources: {
    niveles: {
      resource: 'nivel',
      labelField: 'nombre',
      valueField: 'nombre',
      sort: 'orden',
    },
  },
  beforeSubmit: (payload) => ({
    ...payload,
    tipo: String(payload.tipo ?? 'clase').trim().toLowerCase(),
    nivel:
      payload.nivel === null || payload.nivel === undefined || payload.nivel === ''
        ? null
        : String(payload.nivel).trim(),
  }),
}
