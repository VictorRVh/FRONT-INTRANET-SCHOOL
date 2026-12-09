import type { CrudConfig } from '@/features/crud/types'

const ANIO_ACTUAL = new Date().getFullYear()
const ANIOS = [ANIO_ACTUAL - 1, ANIO_ACTUAL, ANIO_ACTUAL + 1, ANIO_ACTUAL + 2, ANIO_ACTUAL + 3]

const ORDINALES = ['1er', '2do', '3er', '4to', '5to', '6to']

/** Meses que dura cada periodo según la periodización. */
const DURACION_MESES: Record<string, number> = {
  bimestre: 2,
  trimestre: 3,
  cuatrimestre: 4,
  semestre: 6,
}

const ETIQUETAS: Record<string, string> = {
  bimestre: 'Bimestre (2 meses)',
  trimestre: 'Trimestre (3 meses)',
  cuatrimestre: 'Cuatrimestre (4 meses)',
  semestre: 'Semestre (6 meses)',
}

/** Meses naturales que abarca el rango (inicio y fin incluidos). */
function mesesRango(inicio: string, fin: string): number {
  const start = new Date(`${inicio.slice(0, 10)}T00:00:00`)
  const end = new Date(`${fin.slice(0, 10)}T00:00:00`)
  const meses =
    (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1
  return Math.max(1, meses)
}

/** Cantidad de periodos: el rango real del año dividido entre la duración elegida. */
function cantidadPeriodos(tipo: string, inicio: string, fin: string): number {
  const duracion = DURACION_MESES[tipo] ?? 3
  return Math.max(1, Math.ceil(mesesRango(inicio, fin) / duracion))
}

function iso(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Divide el rango del año en N partes iguales en días. */
function dividirRango(inicio: string, fin: string, cantidad: number) {
  const start = new Date(`${inicio.slice(0, 10)}T00:00:00`)
  const end = new Date(`${fin.slice(0, 10)}T00:00:00`)
  const totalDias = Math.max(cantidad, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1)
  const partes: Array<{ fecha_inicio: string; fecha_fin: string }> = []
  for (let index = 0; index < cantidad; index++) {
    const diasInicio = Math.floor((index * totalDias) / cantidad)
    const diasFin = Math.floor(((index + 1) * totalDias) / cantidad) - 1
    const desde = new Date(start.getTime() + diasInicio * 86_400_000)
    const hasta = new Date(start.getTime() + Math.max(diasFin, diasInicio) * 86_400_000)
    partes.push({ fecha_inicio: iso(desde), fecha_fin: iso(hasta) })
  }
  return partes
}

export const anioLectivoConfig: CrudConfig = {
  resource: 'anio-lectivo',
  ruta: '/anio-lectivo',
  title: 'Años Lectivos',
  singular: 'año lectivo',
  queryKey: 'anio-lectivo',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por año…',
  columns: [
    { key: 'nombre', label: 'Año' },
    { key: 'tipo_periodo', label: 'Periodización' },
    { key: 'periodos_count', label: 'Periodos' },
    { key: 'fecha_inicio', label: 'Inicio', kind: 'date' },
    { key: 'fecha_fin', label: 'Fin', kind: 'date' },
    { key: 'activo', label: 'Activo', kind: 'boolean', booleanLabels: ['No', 'Sí'] },
  ],
  fields: [
    {
      name: 'nombre',
      label: 'Año',
      type: 'select',
      required: true,
      options: ANIOS.map((anio) => ({ value: String(anio), label: String(anio) })),
    },
    {
      name: 'tipo_periodo',
      label: 'Periodización',
      type: 'select',
      required: true,
      options: Object.entries(ETIQUETAS).map(([value, label]) => ({ value, label })),
      defaultValue: 'trimestre',
    },
    { name: 'fecha_inicio', label: 'Fecha de inicio', type: 'date', required: true },
    { name: 'fecha_fin', label: 'Fecha de fin', type: 'date', required: true },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: true },
  ],
  /** Al crear el año, genera automáticamente sus periodos dividiendo el rango real. */
  onCreated: async (record) => {
    const tipo = String(record.tipo_periodo ?? 'trimestre')
    const singular = tipo.charAt(0).toUpperCase() + tipo.slice(1)
    const inicio = String(record.fecha_inicio ?? '')
    const fin = String(record.fecha_fin ?? '')
    if (!inicio || !fin) return

    const partes = dividirRango(inicio, fin, cantidadPeriodos(tipo, inicio, fin))
    const { storeOne } = await import('@/features/shared/api')
    for (let index = 0; index < partes.length; index++) {
      await storeOne('periodo', {
        anio_lectivo_id: record.id,
        nombre: `${ORDINALES[index] ?? String(index + 1)} ${singular}`,
        ...partes[index],
        activo: true,
      })
    }
  },
}
