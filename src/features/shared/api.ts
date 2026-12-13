import { http } from '@/lib/http'
import type { Envelope, Paginated } from '@/lib/types'
import type { ListDirection, ListFilter, ListQuery } from './useList'

/**
 * Rutas reales registradas en `routes/api.php` del backend.
 * Los recursos académicos viven bajo `/academico` y los de tesorería bajo
 * `/tesoreria`. Este mapa traduce el nombre corto que usan las configs del
 * front a la ruta del endpoint.
 */
export const RESOURCE_PATHS: Record<string, string> = {
  // Académico
  'ajuste-examen': 'academico/ajuste-examen',
  'anio-lectivo': 'academico/anio-lectivo',
  apoderado: 'academico/apoderado',
  'archivo-entrega': 'academico/archivo-entrega',
  'asistencia-detalle': 'academico/asistencia-detalle',
  'asistencia-sesion': 'academico/asistencia-sesion',
  aula: 'academico/aula',
  'bloque-horario': 'academico/bloque-horario',
  calificacion: 'academico/calificacion',
  capacidad: 'academico/capacidad',
  'carga-academica': 'academico/carga-academica',
  competencia: 'academico/competencia',
  curso: 'academico/curso',
  desempeno: 'academico/desempeno',
  'dia-semana': 'academico/dia-semana',
  'disponibilidad-asignatura': 'academico/disponibilidad-asignatura',
  'disponibilidad-docente': 'academico/disponibilidad-docente',
  egreso: 'academico/egreso',
  'elemento-evaluacion': 'academico/elemento-evaluacion',
  'entrega-tarea': 'academico/entrega-tarea',
  estudiante: 'academico/estudiante',
  examen: 'academico/examen',
  grado: 'academico/grado',
  grupo: 'academico/grupo',
  'historial-matricula': 'academico/historial-matricula',
  horario: 'academico/horario',
  'horario-detalle': 'academico/horario-detalle',
  'instrumento-evaluacion': 'academico/instrumento-evaluacion',
  lectura: 'academico/lectura',
  matricula: 'academico/matricula',
  nivel: 'academico/nivel',
  'programacion-competencia': 'academico/programacion-competencia',
  recurso: 'academico/recurso',
  seccion: 'academico/seccion',
  'sesion-virtual': 'academico/sesion-virtual',
  tarea: 'academico/tarea',
  'tipo-movimiento-matricula': 'academico/tipo-movimiento-matricula',
  // Equivalentes con el modelo real del backend
  periodo: 'academico/periodo-unidad',
  'sesion-academica': 'academico/sesion-clase',
  preinscripcion: 'academico/postulacion',
  // Tesorería
  'aplicacion-pago': 'tesoreria/aplicacion-pago',
  cliente: 'tesoreria/cliente',
  'comprobante-pago': 'tesoreria/comprobante-pago',
  'concepto-pago': 'tesoreria/concepto-pago',
  correlativo: 'tesoreria/correlativo',
  'datos-institucion': 'tesoreria/dato-institucion',
  'detalle-comprobante': 'tesoreria/detalle-comprobante',
  'obligacion-pago': 'tesoreria/obligacion-pago',
  pago: 'tesoreria/pago',
  tarifa: 'tesoreria/tarifa',
  // Administración
  usuario: 'usuario',
  rol: 'rol',
  permiso: 'permiso',
  menu: 'menu',
  sesion: 'sesion',
  notificacion: 'notificacion',
}

/** Devuelve la ruta del endpoint registrada en el backend para un recurso. */
export function resourcePath(resource: string): string {
  return RESOURCE_PATHS[resource] ?? resource
}

export async function fetchList<T>(resource: string, query: ListQuery): Promise<Paginated<T>> {
  const body: Record<string, unknown> = {
    perPage: query.perPage,
    page: query.page,
    sort: query.sort,
    direction: query.direction,
  }
  if (query.fields.length > 0) body.fields = query.fields

  const { data } = await http.post<Envelope<Paginated<T>>>(`/${resourcePath(resource)}/list`, body)
  return data.data
}

/** Catálogo completo de un recurso (sin paginar): niveles, grados, cursos, etc. */
export function fetchAll<T>(
  resource: string,
  options: { sort?: string; direction?: ListDirection; fields?: ListFilter[] } = {},
): Promise<Paginated<T>> {
  return fetchList<T>(resource, {
    perPage: 100,
    page: 1,
    sort: options.sort ?? 'id',
    direction: options.direction ?? 'asc',
    fields: options.fields ?? [],
  })
}

export async function viewOne<T>(resource: string, id: number): Promise<T> {
  const { data } = await http.post<Envelope<T>>(`/${resourcePath(resource)}/view`, { id })
  return data.data
}

export async function storeOne<T>(resource: string, payload: object): Promise<T> {
  const { data } = await http.post<Envelope<T>>(`/${resourcePath(resource)}/store`, payload)
  return data.data
}

export async function updateOne<T>(resource: string, payload: object): Promise<T> {
  const { data } = await http.post<Envelope<T>>(`/${resourcePath(resource)}/update`, payload)
  return data.data
}

export async function deleteOne(resource: string, id: number): Promise<void> {
  await http.post<Envelope<null>>(`/${resourcePath(resource)}/delete`, { id })
}
