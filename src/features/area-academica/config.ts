import type { CrudConfig } from '@/features/crud/types'

/** Orden oficial de las áreas curriculares del CNEB (MINEDU). */
const ORDEN_AREAS_CURRICULARES = [
  'comunicacion',
  'matematica',
  'ciencia y tecnologia',
  'personal social',
  'ciencias sociales',
  'desarrollo personal, ciudadania y civica',
  'educacion para el trabajo',
  'ingles',
  'arte y cultura',
  'educacion fisica',
  'educacion religiosa',
  'castellano como segunda lengua',
  'tutoria',
]

/** Opciones del campo Estado (se envían como booleano en beforeSubmit). */
const ESTADO_OPTIONS = [
  { value: '1', label: 'Activo' },
  { value: '0', label: 'Inactivo' },
]

/** Filtro de estado: la tabla muestra activos e inactivos por defecto. */
const ESTADO_FILTER = {
  field: 'activo',
  label: 'Estado',
  defaultValue: 'todos',
  options: [
    { value: '1', label: 'Activos' },
    { value: '0', label: 'Inactivos' },
    { value: 'todos', label: 'Todos' },
  ],
}

export function normalizarTexto(valor: unknown): string {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

export function areaCurricularDe(fila: Record<string, unknown>): Record<string, unknown> | null {
  const relacion = fila.area_curricular
  return relacion && typeof relacion === 'object'
    ? (relacion as Record<string, unknown>)
    : null
}

function ordenAreaCurricular(fila: Record<string, unknown>): number {
  const area = areaCurricularDe(fila)
  const orden = Number(area?.orden)
  if (Number.isFinite(orden) && orden > 0) return orden

  const nombre = normalizarTexto(area?.nombre ?? fila.area_curricular_cneb)
  if (!nombre) return Number.MAX_SAFE_INTEGER

  const indice = ORDEN_AREAS_CURRICULARES.indexOf(nombre)
  return indice >= 0 ? indice + 1 : Number.MAX_SAFE_INTEGER - 1
}

/**
 * Agrupa las áreas académicas por área curricular en el orden oficial del
 * CNEB y ordena cada grupo por nombre. La unicidad la garantiza el backend.
 */
function agruparPorAreaCurricular(
  filas: Record<string, unknown>[],
): Record<string, unknown>[] {
  return [...filas].sort((a, b) => {
    const diferenciaOrden = ordenAreaCurricular(a) - ordenAreaCurricular(b)
    if (diferenciaOrden !== 0) return diferenciaOrden

    const diferenciaArea = normalizarTexto(areaCurricularDe(a)?.nombre ?? a.area_curricular_cneb).localeCompare(
      normalizarTexto(areaCurricularDe(b)?.nombre ?? b.area_curricular_cneb),
      'es',
    )
    if (diferenciaArea !== 0) return diferenciaArea

    return normalizarTexto(a.nombre).localeCompare(normalizarTexto(b.nombre), 'es', {
      numeric: true,
    })
  })
}

interface CursoHorasPayload {
  nombre?: string
  horas_semanales?: number | string
}

/** Calcula las horas del área, las distribuidas en cursos y las disponibles. */
function distribucionHoras(payload: Record<string, unknown>) {
  const horasArea = Number(payload.horas_semanales)
  const area = Number.isFinite(horasArea) && horasArea > 0 ? horasArea : 0
  const cursos = Array.isArray(payload.cursos_detalle)
    ? (payload.cursos_detalle as CursoHorasPayload[])
    : []
  const distribuidas = cursos.reduce((total, curso) => {
    const horas = Number(curso?.horas_semanales)
    return total + (Number.isFinite(horas) && horas > 0 ? horas : 0)
  }, 0)
  return {
    area,
    distribuidas,
    disponibles: Math.max(0, area - distribuidas),
    excedido: distribuidas > area,
  }
}

export const areaAcademicaConfig: CrudConfig = {
  resource: 'area-academica',
  ruta: '/curso',
  title: 'Áreas académicas',
  singular: 'área académica',
  description:
    'Áreas académicas por grado con sus cursos. Si no agregas cursos, se crea automáticamente uno con el nombre del área.',
  queryKey: 'area-academica',
  searchField: 'nombre',
  searchPlaceholder: 'Buscar por nombre.',
  perPage: 100,
  showRowNumber: true,
  columns: [
    {
      key: 'area_curricular_id',
      label: 'Área curricular',
      kind: 'relation',
      path: 'area_curricular.nombre',
    },
    { key: 'nombre', label: 'Área académica' },
    { key: 'es_transversal', label: 'Tipo', kind: 'boolean', booleanLabels: ['Curricular', 'Transversal'] },
    { key: 'cursos_texto', label: 'Cursos' },
    { key: 'horas_semanales', label: 'Horas', numeric: true },
    { key: 'codigo', label: 'Código' },
    { key: 'activo', label: 'Estado', kind: 'boolean', booleanLabels: ['Inactivo', 'Activo'] },
  ],
  filters: [ESTADO_FILTER],
  fields: [
    // Selector de nivel: filtra grados y áreas curriculares del formulario.
    { name: 'nivel_id', label: 'Nivel', type: 'select', required: true, source: 'niveles', virtual: true },
    {
      name: 'grado_id',
      label: 'Grado',
      type: 'select',
      required: true,
      source: 'grados',
      filterBy: { field: 'nivel_id', formField: 'nivel_id' },
    },
    {
      name: 'es_transversal',
      label: '¿Es un área transversal?',
      type: 'checkbox',
      defaultValue: false,
      fullWidth: true,
    },
    {
      name: 'nombre',
      label: 'Nombre del área académica',
      type: 'text',
      required: true,
      maxLength: 255,
      fullWidth: true,
    },
    {
      name: 'area_curricular_cneb',
      label: 'Área curricular CNEB',
      type: 'text',
      maxLength: 150,
      placeholder: 'Ej. Matemática',
      visibleWhen: { field: 'es_transversal', equals: false },
    },
    {
      name: 'horas_semanales',
      label: 'Horas semanales',
      type: 'number',
      min: 0,
      max: 60,
      defaultValue: 0,
      visibleWhen: { field: 'es_transversal', equals: false },
    },
    { name: 'codigo', label: 'Código', type: 'text', maxLength: 50 },
    {
      name: 'activo',
      label: 'Estado',
      type: 'select',
      defaultValue: '1',
      options: ESTADO_OPTIONS,
    },
    {
      name: 'cursos_detalle',
      label: 'Cursos del área (opcional)',
      type: 'repeatable',
      maxLength: 255,
      placeholder: 'Ej. Aritmética',
      addLabel: 'Agregar curso',
      visibleWhen: { field: 'es_transversal', equals: false },
      numberField: {
        name: 'horas_semanales',
        label: 'Horas semanales del curso',
        placeholder: 'Horas',
        min: 0,
        max: 60,
        step: 1,
        defaultValue: 0,
      },
      summary: (payload) => {
        const { area, distribuidas, disponibles } = distribucionHoras(payload)
        return `Horas del área: ${area} h · Distribuidas: ${distribuidas} h · Disponibles: ${disponibles} h`
      },
    },
    {
      name: 'competencias_nombres',
      label: 'Competencias',
      type: 'repeatable',
      maxLength: 255,
      placeholder: 'Ej. Resuelve problemas de cantidad',
      addLabel: 'Agregar competencia',
    },
  ],
  selectSources: {
    niveles: { resource: 'nivel', labelField: 'nombre', sort: 'orden' },
    grados: { resource: 'grado', labelField: ['nombre', 'nivel.nombre'], sort: 'orden' },
  },
  transformRows: agruparPorAreaCurricular,
  validate: (payload) => {
    const { area, distribuidas, excedido } = distribucionHoras(payload)
    if (excedido) {
      return `Las horas de los cursos (${distribuidas} h) superan las horas semanales del área (${area} h).`
    }
    return null
  },
  beforeSubmit: (payload) => {
    const { competencias_nombres, cursos_detalle, ...resto } = payload
    const activo = payload.activo === true || payload.activo === '1' || payload.activo === 1
    const esTransversal = payload.es_transversal === true
    return {
      ...resto,
      activo,
      es_transversal: esTransversal,
      area_curricular_cneb: esTransversal ? null : (payload.area_curricular_cneb ?? null),
      competencias: Array.isArray(competencias_nombres) ? competencias_nombres : [],
      cursos: esTransversal
        ? []
        : Array.isArray(cursos_detalle)
          ? cursos_detalle
          : [],
    }
  },
}
