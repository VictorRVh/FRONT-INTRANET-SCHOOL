import type { CrudConfig } from '@/features/crud/types'

const ANIO_ACTUAL = new Date().getFullYear()
const ANIOS = [ANIO_ACTUAL - 1, ANIO_ACTUAL, ANIO_ACTUAL + 1, ANIO_ACTUAL + 2, ANIO_ACTUAL + 3]

const ORDINALES = ['1er', '2do', '3er', '4to', '5to', '6to']

/** Periodos al año según la duración de cada uno. */
const CANTIDADES: Record<string, number> = {
  bimestre: 6,
  trimestre: 4,
  cuatrimestre: 3,
  semestre: 2,
}

const ETIQUETAS: Record<string, string> = {
  bimestre: 'Bimestre (2 meses · 6 al año)',
  trimestre: 'Trimestre (3 meses · 4 al año)',
  cuatrimestre: 'Cuatrimestre (4 meses · 3 al año)',
  semestre: 'Semestre (6 meses · 2 al año)',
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
  /** Al crear el año, genera automáticamente sus periodos según la duración elegida. */
  onCreated: async (record) => {
    const tipo = String(record.tipo_periodo ?? 'trimestre')
    const cantidad = CANTIDADES[tipo] ?? 4
    const singular = tipo.charAt(0).toUpperCase() + tipo.slice(1)
    const inicio = String(record.fecha_inicio ?? '')
    const fin = String(record.fecha_fin ?? '')
    if (!inicio || !fin) return

    const partes = dividirRango(inicio, fin, cantidad)
    const { storeOne } = await import('@/features/shared/api')
    for (let index = 0; index < partes.length; index++) {
      await storeOne('periodo', {
        anio_lectivo_id: record.id,
        nombre: `${ORDINALES[index]} ${singular}`,        ...partes[index],
        activo: true,
      })
    }
  },
}
