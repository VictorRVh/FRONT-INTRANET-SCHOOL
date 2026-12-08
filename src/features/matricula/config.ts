import type { CrudConfig } from '@/features/crud/types'
import { fetchList, storeOne } from '@/features/shared/api'

const tipoQuery = {
  perPage: 100,
  page: 1,
  sort: 'id' as const,
  direction: 'asc' as const,
  fields: [],
}

/** Cada matrícula nueva deja rastro en el historial (exigido por normativa). */
async function historialDeMatricula(record: Record<string, unknown>) {
  const [anteriores, tipos] = await Promise.all([
    fetchList<{ id: number }>('matricula', {
      ...tipoQuery,
      fields: [{ field: 'estudiante_id', value: Number(record.estudiante_id) }],
    }),
    fetchList<{ id: number; nombre: string }>('tipo-movimiento-matricula', tipoQuery),
  ])

  const hayPrevia = anteriores.data.some((matricula) => matricula.id !== Number(record.id))
  const tipo = tipos.data.find((item) =>
    hayPrevia ? item.nombre === 'Reingreso' : item.nombre === 'Matrícula inicial',
  )
  if (!tipo) return

  const hoy = new Date().toISOString().slice(0, 10)
  await storeOne('historial-matricula', {
    matricula_id: record.id,
    tipo_movimiento_id: tipo.id,
    fecha_movimiento: String(record.fecha_matricula ?? '').slice(0, 10) || hoy,
    aula_destino_id: record.aula_id ?? null,
    motivo: hayPrevia ? 'Reingreso del estudiante' : 'Matrícula inicial',
  })
}

export const matriculaConfig: CrudConfig = {
  resource: 'matricula',
  ruta: '/matricula',
  title: 'Matrículas',
  singular: 'matrícula',
  description: 'Matrículas de estudiantes por periodo y aula.',
  queryKey: 'matricula',
  columns: [
    {
      key: 'estudiante',
      label: 'Estudiante',
      kind: 'relation',
      parts: ['estudiante.nombres', 'estudiante.apellidos'],
    },
    { key: 'dni', label: 'DNI', kind: 'relation', path: 'estudiante.dni' },
    { key: 'periodo', label: 'Periodo', kind: 'relation', path: 'periodo.nombre' },
    { key: 'aula', label: 'Aula', kind: 'relation', path: 'aula.nombre' },
    { key: 'grado', label: 'Grado', kind: 'relation', path: 'aula.grado_area.nombre' },
    { key: 'fecha_matricula', label: 'Fecha', kind: 'date' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    {
      name: 'estudiante_id',
      label: 'Estudiante',
      type: 'select',
      required: true,
      source: 'estudiantes',
    },
    { name: 'periodo_id', label: 'Periodo', type: 'select', required: true, source: 'periodos' },
    { name: 'aula_id', label: 'Aula', type: 'select', required: true, source: 'aulas' },
    {
      name: 'fecha_matricula',
      label: 'Fecha de matrícula',
      type: 'date',
      required: true,
      defaultValue: new Date().toISOString().slice(0, 10),
    },
    { name: 'fecha_inicio', label: 'Fecha de inicio', type: 'date' },
    { name: 'fecha_fin', label: 'Fecha de fin', type: 'date' },
  ],
  selectSources: {
    estudiantes: { resource: 'estudiante', labelField: ['nombres', 'apellidos'] },
    periodos: { resource: 'periodo', labelField: 'nombre' },
    aulas: { resource: 'aula', labelField: ['nombre', 'grado_area.nombre'] },
  },
  onCreated: historialDeMatricula,
}
