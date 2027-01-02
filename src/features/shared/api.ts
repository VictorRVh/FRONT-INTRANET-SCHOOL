import { useQuery } from '@tanstack/react-query'
import { http } from '@/lib/http'
import type { Envelope, LoginResponse, Paginated, Usuario } from '@/lib/types'
import type { ListDirection, ListFilter, ListQuery } from './useList'
import type { Rol } from '@/lib/types'
import type { Curso, Grado, Nivel } from '@/lib/catalogos'
import { useAuthStore } from '@/stores/auth'

/**
 * Rutas reales registradas en `routes/api.php` del backend.
 * Los recursos academicos viven bajo `/academico` y los de tesoreria bajo
 * `/tesoreria`. Este mapa traduce el nombre corto que usan las configs del
 * front a la ruta del endpoint.
 */
export const RESOURCE_PATHS: Record<string, string> = {
  // Academico
  'ajuste-examen': 'academico/ajuste-examen',
  'anio-lectivo': 'academico/anio-lectivo',
  apoderado: 'academico/apoderado',
  'archivo-entrega': 'academico/archivo-entrega',
  'area-curricular': 'academico/area-curricular',
  'area-academica': 'academico/area-academica',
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
  preinscripcion: 'preinscripcion',
  // Tesoreria
  'aplicacion-pago': 'tesoreria/aplicacion-pago',
  'comprobante-pago': 'tesoreria/comprobante-pago',
  'concepto-pago': 'tesoreria/concepto-pago',
  correlativo: 'tesoreria/correlativo',
  'datos-institucion': 'tesoreria/dato-institucion',
  'detalle-comprobante': 'tesoreria/detalle-comprobante',
  'obligacion-pago': 'tesoreria/obligacion-pago',
  pago: 'tesoreria/pago',
  tarifa: 'tesoreria/tarifa',
  // Administracion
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

/** Catalogo completo de un recurso (sin paginar): niveles, grados, cursos, etc. */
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

/**
 * Consultas reutilizables.
 *
 * Todas pasan por la misma clave: `[nombre, parametrosNormalizados]`.
 * React Query agrupa las peticiones con la misma clave (solo va una vez al
 * backend) y publica una sola actualizacion en cache para todos los que la
 * usan. Para forzar una recarga, invalida por el primer trozo de la clave.
 */

export interface ApiQueryOptions {
  enabled?: boolean
  staleTime?: number
}

export interface ApiListParams {
  sort?: string
  direction?: ListDirection
  fields?: ListFilter[]
  page?: number
  perPage?: number
}

const API_STALE_TIME = 60_000

function normalizarParametros(valor: unknown): unknown {
  if (Array.isArray(valor)) return valor.map(normalizarParametros)
  if (valor instanceof Date) return valor.toISOString()
  if (valor !== null && typeof valor === 'object') {
    return Object.fromEntries(
      Object.entries(valor as Record<string, unknown>)
        .filter(([, item]) => item !== undefined)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([clave, item]) => [clave, normalizarParametros(item)]),
    )
  }
  return valor ?? null
}

/** Mismos parametros siempre producen la misma clave de consulta. */
export function apiQueryKey(nombre: string, parametros: object = {}): readonly [string, unknown] {
  return [nombre, normalizarParametros(parametros)] as const
}

function useApiQueryCore<T>(
  nombre: string,
  parametros: object,
  consultar: () => Promise<T>,
  opciones: ApiQueryOptions = {},
) {
  return useQuery<T>({
    queryKey: apiQueryKey(nombre, parametros),
    queryFn: consultar,
    enabled: opciones.enabled ?? true,
    staleTime: opciones.staleTime ?? API_STALE_TIME,
    refetchOnWindowFocus: false,
  })
}

/** Lista cualquier recurso: solo recibe el recurso y sus parametros. */
export function useApiList<T>(
  resource: string,
  parametros: ApiListParams = {},
  opciones: ApiQueryOptions = {},
) {
  const query: ListQuery = {
    page: parametros.page ?? 1,
    perPage: parametros.perPage ?? 100,
    sort: parametros.sort ?? 'id',
    direction: parametros.direction ?? 'asc',
    fields: [...(parametros.fields ?? [])].sort((a, b) =>
      `${a.field}:${String(a.value)}`.localeCompare(`${b.field}:${String(b.value)}`),
    ),
  }
  return useApiQueryCore<Paginated<T>>(resource, query, () => fetchList<T>(resource, query), opciones)
}

/** Consulta POST personalizada: solo recibe la ruta y el cuerpo. */
export function useApiPost<T>(
  path: string,
  body: Record<string, unknown> = {},
  opciones: ApiQueryOptions = {},
) {
  return useApiQueryCore<T>(
    path,
    body,
    async () => {
      const { data } = await http.post<Envelope<T>>(path, body)
      return data.data
    },
    opciones,
  )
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

/* ───────────────────────── Auth ───────────────────────── */

export async function login(identifier: string, passwordHash: string): Promise<LoginResponse> {
  const { data } = await http.post<Envelope<LoginResponse>>('/usuario/login', {
    email: identifier,
    password_hash: passwordHash,
  })
  return data.data
}

export async function fetchMe(): Promise<Usuario> {
  const { data } = await http.post<Envelope<Usuario>>('/usuario/me')
  return data.data
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await http.post<Envelope<null>>('/usuario/cambiar-password', {
    password_actual: currentPassword,
    nueva_password: newPassword,
    nueva_password_confirmation: newPassword,
  })
}

/* ──────────────────────── Usuarios ──────────────────────── */

export interface UsuarioCompleto {
  id: number
  rol_id: number
  nombres: string
  apellidos: string
  apellido_paterno?: string | null
  apellido_materno?: string | null
  dni?: string | null
  email?: string | null
  telefono?: string | null
  celular?: string | null
  direccion?: string | null
  codigo_modular?: string | null
  cargo?: string | null
  colegiatura?: string | null
  especialidad?: string | null
  codigo?: string | null
  fecha_nacimiento?: string | null
  ocupacion?: string | null
  avatar_url?: string | null
  activo: boolean
  must_change_password?: boolean
  ultimo_acceso?: string | null
  rol: Rol | null
}

export interface UsuarioFormPayload {
  rol_id: number
  nombres: string
  apellido_paterno: string
  apellido_materno: string
  dni: string
  email: string | null
  password_hash?: string
  telefono?: string | null
  celular?: string | null
  direccion?: string | null
  codigo_modular?: string | null
  cargo?: string | null
  colegiatura?: string | null
  especialidad?: string | null
  codigo?: string | null
  fecha_nacimiento?: string | null
  ocupacion?: string | null
  activo: boolean
  must_change_password?: boolean
}

export const usuariosApi = {
  list: (query: ListQuery): Promise<Paginated<UsuarioCompleto>> => fetchList<UsuarioCompleto>('usuario', query),
  view: (id: number) => viewOne<UsuarioCompleto>('usuario', id),
  store: (payload: UsuarioFormPayload) => storeOne<UsuarioCompleto>('usuario', payload),
  update: (id: number, payload: UsuarioFormPayload) =>
    updateOne<UsuarioCompleto>('usuario', { ...payload, id }),
  remove: (id: number) => deleteOne('usuario', id),
}

/* ───────────────────────── Roles ───────────────────────── */

export interface RolCompleto {
  id: number
  nombre: string
  slug: string
  descripcion: string | null
  area?: string | null
  nivel_privilegio: number
  es_sistema: boolean
}

export interface RolFormPayload {
  nombre: string
  slug: string
  descripcion: string | null
  area?: string | null
  nivel_privilegio: number
  es_sistema: boolean
}

export interface MenuRolPivot {
  puede_ver: boolean
  puede_crear: boolean
  puede_editar: boolean
  puede_eliminar: boolean
}

export interface MenuRolAsignado {
  id: number
  nombre: string
  slug: string
  area?: string | null
  nivel_privilegio: number
  pivot?: MenuRolPivot
}

export interface MenuTreeNode {
  id: number
  menu_padre_id?: number
  nombre: string
  icono?: string
  ruta?: string
  orden: number
  es_visible: boolean
  es_tecnico?: boolean | number
  roles?: MenuRolAsignado[]
  hijos?: MenuTreeNode[]
}

export interface SyncRoleRow {
  rol_id: number
  puede_ver: boolean
  puede_crear: boolean
  puede_editar: boolean
  puede_eliminar: boolean
}

export const rolesApi = {
  list: (query: ListQuery): Promise<Paginated<RolCompleto>> => fetchList<RolCompleto>('rol', query),
  store: (payload: RolFormPayload) => storeOne<RolCompleto>('rol', payload),
  update: (id: number, payload: RolFormPayload) => updateOne<RolCompleto>('rol', { ...payload, id }),
  remove: (id: number) => deleteOne('rol', id),
  arbol: async (): Promise<MenuTreeNode[]> => {
    const { data } = await http.post<Envelope<MenuTreeNode[]>>('/menu/arbol')
    return data.data
  },
  syncRoles: async (menuId: number, roles: SyncRoleRow[]): Promise<void> => {
    await http.post<Envelope<null>>('/menu/sync-roles', { menu_id: menuId, roles })
  },
  syncRole: async (rolId: number, menus: Array<{ menu_id: number } & MenuRolPivot>): Promise<void> => {
    await http.post<Envelope<null>>('/menu/sync-role', { rol_id: rolId, menus })
  },
  cloneRole: async (fromRolId: number, toRolId: number, mode: 'replace' | 'merge' = 'replace'): Promise<void> => {
    await http.post<Envelope<null>>('/menu/clone-role', {
      from_rol_id: fromRolId,
      to_rol_id: toRolId,
      mode,
    })
  },
  batchApply: async (
    menuId: number,
    rolIds: number[],
    permisos: MenuRolPivot,
  ): Promise<void> => {
    await http.post<Envelope<null>>('/menu/batch-apply', {
      menu_id: menuId,
      rol_ids: rolIds,
      ...permisos,
    })
  },
  bulkSync: async (
    cells: Array<{ menu_id: number; rol_id: number } & MenuRolPivot>,
  ): Promise<void> => {
    await http.post<Envelope<null>>('/menu/bulk-sync', { cells })
  },
}

export function flattenTree(nodes: MenuTreeNode[], depth = 0): Array<{ node: MenuTreeNode; depth: number }> {
  return nodes.flatMap((node) => [
    { node, depth },
    ...flattenTree(node.hijos ?? [], depth + 1),
  ])
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/* ──────────────────────── Permisos ──────────────────────── */

export interface PermisoCompleto {
  id: number
  nombre: string
  slug: string
  modulo: string
  descripcion: string | null
}

export const permisosApi = {
  list: (query: ListQuery): Promise<Paginated<PermisoCompleto>> => fetchList<PermisoCompleto>('permiso', query),
}

/* ──────────────────────── Sesiones ──────────────────────── */

export interface SesionCompleta {
  id: number
  usuario_id: number
  ip_address: string | null
  user_agent: string | null
  fecha_inicio: string
  fecha_expiracion: string
  activa: boolean
  usuario: {
    id: number
    nombres: string
    apellidos: string
    email: string
  } | null
}

export const sesionesApi = {
  list: (query: ListQuery): Promise<Paginated<SesionCompleta>> => fetchList<SesionCompleta>('sesion', query),
  cerrar: async (id: number): Promise<void> => {
    await http.post<Envelope<null>>('/sesion/cerrar', { id })
  },
}

/* ────────────────────── Notificaciones ───────────────────── */

export interface NotificacionCompleta {
  id: number
  usuario_id: number
  titulo: string
  mensaje: string | null
  tipo: 'info' | 'alerta' | 'error' | 'exito' | null
  leida: boolean
  fecha_creacion: string
  fecha_lectura: string | null
  usuario?: {
    id: number
    nombres: string
    apellidos: string
    email: string
  } | null
}

export const notificacionesApi = {
  list: (query: ListQuery): Promise<Paginated<NotificacionCompleta>> =>
    fetchList<NotificacionCompleta>('notificacion', query),

  noLeidas: async (): Promise<NotificacionCompleta[]> => {
    const { data } = await http.post<Envelope<NotificacionCompleta[]>>('/notificacion/no-leidas')
    return data.data
  },

  misNotificaciones: async (options: { perPage?: number; page?: number; soloNoLeidas?: boolean } = {}) => {
    const { data } = await http.post<Envelope<Paginated<NotificacionCompleta>>>('/notificacion/mis-notificaciones', {
      perPage: options.perPage ?? 8,
      page: options.page ?? 1,
      ...(options.soloNoLeidas ? { solo_no_leidas: true } : {}),
    })
    return data.data
  },

  marcarLeida: async (id: number): Promise<void> => {
    await http.post<Envelope<null>>('/notificacion/marcar-leida', { id })
  },

  marcarTodasLeidas: async (): Promise<void> => {
    await http.post<Envelope<null>>('/notificacion/marcar-todas-leidas', {})
  },
}

/* ──────────────────────── Perfil ────────────────────────── */

export interface ProfilePayload {
  nombres: string
  apellido_paterno: string
  apellido_materno: string
  dni: string
  email: string | null
  telefono: string | null
  celular: string | null
  direccion: string | null
}

export async function updateProfile(payload: ProfilePayload): Promise<Usuario> {
  const id = useAuthStore.getState().usuario?.id
  const { data } = await http.post<Envelope<Usuario>>('/usuario/update', { ...payload, id })
  return data.data
}

export async function uploadAvatar(file: File): Promise<Usuario> {
  const form = new FormData()
  form.append('avatar', file)
  const { data } = await http.post<Envelope<Usuario>>('/usuario/upload-avatar', form)
  return data.data
}

export async function removeAvatar(): Promise<Usuario> {
  const { data } = await http.post<Envelope<Usuario>>('/usuario/remove-avatar', {})
  return data.data
}

/* ─────────────────────── Institucion ────────────────────── */

export const institucionApi = {
  niveles: () => fetchAll<Nivel>('nivel', { sort: 'orden' }),
  grados: () => fetchAll<Grado>('grado', { sort: 'orden' }),
  cursos: () => fetchAll<Curso>('curso', { sort: 'nombre' }),
}

/* ────────────────────── Anio lectivo ────────────────────── */

export interface AnioLectivoResumen {
  id: number
  nombre: string
  fecha_inicio: string
  fecha_fin: string
  activo: boolean
}

export const calendarioApi = {
  anios: () => fetchAll<AnioLectivoResumen>('anio-lectivo', { sort: 'id', direction: 'desc' }),

  fechas: async (anioLectivoId: number): Promise<string[]> => {
    const { data } = await http.post<Envelope<{ fechas: string[] }>>('/anio-lectivo/calendario', {
      anio_lectivo_id: anioLectivoId,
    })
    return data.data.fechas
  },

  sync: async (anioLectivoId: number, fechas: string[]): Promise<string[]> => {
    const { data } = await http.post<Envelope<{ fechas: string[] }>>(
      '/anio-lectivo/calendario-sync',
      { anio_lectivo_id: anioLectivoId, fechas },
    )
    return data.data.fechas
  },
}

// ───────────────────── Docente portal ─────────────────────

export interface SesionHoy {
  horario_detalle_id: number
  grupo_id: number
  curso: string
  grupo: string
  aula: string
  bloque: string
  hora_inicio: string
  hora_fin: string
  asistencia_registrada: boolean
}

export interface AlertaHoy {
  tipo: string
  texto: string
}

export interface PeriodoCerrado {
  periodo_id: number
  nombre: string
  fecha_fin: string
}

export interface AvisoDocente {
  titulo: string
  mensaje: string
  tipo: string
  fecha: string
}

export interface InicioDocente {
  fecha: string
  anio_lectivo: string
  total_grupos: number
  sesiones_hoy: SesionHoy[]
  asistencia_pendiente: number
  entregas_por_revisar: number
  alertas: AlertaHoy[]
  periodos_por_cerrar: PeriodoCerrado[]
  avisos: AvisoDocente[]
}

export interface GrupoDocente {
  grupo_id: number
  aula_id: number
  codigo: string
  nombre: string
  curso: string
  area_curricular: string | null
  aula: string
  anio_lectivo: string
  total_estudiantes: number
  sesiones_semana: number
  es_tutor: boolean
  estado: string
}

export interface GrupoRoster {
  grupo_id: number
  nombre: string
  curso: string
  aula: string
  total_estudiantes: number
}

// ── Evaluación de Enfoques Transversales (cargo Tutor) ──

export type ValoracionEnfoque = 'AD' | 'A' | 'B' | 'C'

export interface PeriodoTutor {
  periodo_id: number
  nombre: string
  numero: number | null
  fecha_inicio: string | null
  fecha_fin: string | null
  vencido: boolean
}

export interface AulaTutor {
  aula_id: number
  nombre: string
  grado: string | null
  seccion: string | null
  nivel: string | null
  anio_lectivo_id: number | null
  anio_lectivo: string | null
  total_estudiantes: number
  periodos: PeriodoTutor[]
}

export interface EnfoqueTransversal {
  enfoque_id: number
  codigo: string | null
  nombre: string
  descripcion: string | null
  orden: number
}

export interface EvaluacionEnfoqueItem {
  estudiante_id: number
  enfoque_id: number
  valoracion: ValoracionEnfoque | null
  observacion?: string | null
  tutor_id?: number | null
  actualizado_en?: string | null
}

export interface MatrizEnfoquesTransversales {
  aula: Omit<AulaTutor, 'periodos' | 'total_estudiantes'>
  periodo: PeriodoTutor
  periodos: PeriodoTutor[]
  tutor: { usuario_id: number; nombre: string }
  escala: ValoracionEnfoque[]
  enfoques: EnfoqueTransversal[]
  estudiantes: EstudianteRoster[]
  evaluaciones: EvaluacionEnfoqueItem[]
}

export interface EstudianteRoster {
  estudiante_id: number
  codigo: string
  dni: string
  apellidos: string
  nombres: string
  nombre_completo: string
  estado_estudiante: string
  estado?: string | null
  observacion?: string | null
}

export interface DetalleHorario {
  horario_detalle_id: number
  grupo_id: number
  dia: string
  dia_orden: number
  bloque: string
  hora_inicio: string
  hora_fin: string
  curso: string
  grupo: string
  aula: string
}

export interface NotaDocente {
  estudiante_id: number
  nombre_completo: string
  periodo: string
  promedio: string
  situacion: string | null
  observacion: string | null
}

export interface SesionAsistenciaDia {
  horario_detalle_id: number
  grupo_id: number
  curso: string
  grupo: string
  aula: string
  bloque: string
  hora_inicio: string
  hora_fin: string
}

export interface AsistenciaDia {
  fecha: string
  sesion_id: number | null
  registrada: boolean
  fecha_registro: string | null
  sesion: SesionAsistenciaDia
  estudiantes: EstudianteRoster[]
}

export interface ItemAsistencia {
  estudiante_id: number
  estado: string
  observacion?: string | null
}

export interface HistorialAsistencia {
  sesion_id: number
  fecha: string
  estado: string
  fecha_registro: string | null
  curso: string
  grupo: string
  aula: string
  total_estudiantes: number
  presente: number
  tardanza: number
  ausente: number
  justificado: number
}

async function postDocente<T>(ruta: string, body: Record<string, unknown> = {}): Promise<T> {
  const { data } = await http.post<Envelope<T>>(ruta, body)
  return data.data
}

// ── Mis Secciones · Resumen ──

export interface ResumenSeccion {
  grupo: { grupo_id: number; nombre: string; curso: string; aula: string }
  total_estudiantes: number
  sesiones_hoy: number
  asistencia_pendiente: number
  ultimo_registro_asistencia: string | null
  avisos_inasistencia: number
  es_tutor: boolean
  accesos_rapidos: string[]
}

// ── Asistencia · Resumen del mes ──

export interface FilaResumenMes {
  grupo_id: number
  curso: string
  aula: string
  estudiante_id: number
  codigo: string
  nombre_completo: string
  presente: number
  tardanza: number
  ausente: number
  justificado: number
  total_registros: number
  porcentaje_asistencia: number | null
}

export interface ResumenAsistenciaMes {
  mes: number
  anio: number
  sesiones_registradas: number
  estudiantes: FilaResumenMes[]
}

// ── Asistencia · Avisos a Dirección ──

export interface AvisoInasistencia {
  aviso_id: number
  estudiante_id: number
  nombre_completo: string
  aula: string
  dias_consecutivos: number
  fecha_ultima_asistencia: string | null
  estado: string
  derivado_a: string | null
  fecha_derivacion: string | null
}

// ── Evaluación · selector de periodo ──

export interface PeriodoDocente {
  periodo_id: number
  nombre: string
  fecha_inicio: string | null
  fecha_fin: string | null
  vencido: boolean
}

// ── Planificación · Qué enseño (solo lectura, catálogo CNEB) ──

export interface CurriculoCapacidad {
  capacidad_id: number
  nombre: string
  estandares: Array<{ estandar_id: number; ciclo: string | null; codigo: string | null; nombre: string }>
  desempenos: Array<{
    desempeno_id: number
    nombre: string
    grado_id: number | null
    edad_desde: string | null
    edad_hasta: string | null
  }>
}

export interface CurriculoCompetencia {
  competencia_id: number
  nombre: string
  es_transversal: boolean
  capacidades: CurriculoCapacidad[]
}

export interface CurriculoArea {
  area_curricular_id: number
  nombre: string
  codigo: string | null
  orden: number
  competencias: CurriculoCompetencia[]
}

export interface CurriculoGrado {
  grado_id: number
  nombre: string
  ciclo: string | null
  orden: number
  areas: CurriculoArea[]
}

export interface CurriculoCiclo {
  ciclo: string | null
  grados: CurriculoGrado[]
}

export interface CurriculoNivel {
  nivel_id: number
  nombre: string
  ciclos: CurriculoCiclo[]
}

export interface CurriculoDocente {
  grupo_id: number | null
  grado_id: number | null
  grado: string | null
  ciclo: string | null
  curso_id: number | null
  curso: string | null
  area_curricular_id: number | null
  area_curricular: string | null
  area_curricular_configurada: boolean
  niveles: CurriculoNivel[]
  competencias_transversales: CurriculoCompetencia[]
  competencias_institucionales: CurriculoCompetencia[]
}

// ── Planificación · Plan del año ──

export interface ProgramacionAnualItem {
  programacion_id: number
  competencia_id: number
  competencia: string
  es_transversal: boolean
  periodo_previsto: number | null
  periodo: string | null
  orden: number
  estado: string
}

export interface ProgramacionAnualInput {
  competencia_id: number
  periodo_previsto?: number | null
  orden?: number
}

// ── Planificación · Clases ──

export interface SesionClaseItem {
  sesion_id: number
  periodo_id: number | null
  periodo: string | null
  bimestre: number | null
  titulo: string | null
  descripcion: string | null
  proposito: string | null
  secuencia_didactica: string | null
  estrategias: string | null
  evaluacion: string | null
  fecha_sesion: string | null
  orden: number
  estado: string
}

export interface SesionClaseInput {
  id?: number
  grupo_id: number
  periodo_id?: number | null
  bimestre?: number | null
  titulo?: string | null
  descripcion?: string | null
  proposito?: string | null
  secuencia_didactica?: string | null
  estrategias?: string | null
  evaluacion?: string | null
  fecha_sesion?: string | null
  orden?: number
  estado?: string | null
}

// ── Evaluación · estructura y calificaciones ──

export interface ValoracionEvidencia {
  estudiante_id: number
  nota: number | null
  valoracion: string | null
  observacion: string | null
}

export type NivelCalificacionElemento =
  | 'competencia'
  | 'capacidad'
  | 'desempeno'
  | 'instrumento'

export interface EvidenciaEvaluacion {
  elemento_evaluacion_id: number
  programacion_competencia_id: number | null
  nombre: string | null
  abreviatura: string | null
  peso: number
  capacidad_id: number | null
  capacidad: string | null
  desempeno_id: number | null
  desempeno: string | null
  instrumento_id: number | null
  instrumento: string | null
  nivel_calificacion: NivelCalificacionElemento
  valoraciones: ValoracionEvidencia[]
}

export interface AjusteInstrumentoEvaluacion {
  instrumento_id: number
  nombre: string
  abreviatura: string | null
  peso: number
}

export interface AjusteDesempenoEvaluacion {
  desempeno_id: number
  nombre: string
  abreviatura: string | null
  peso: number
  instrumentos: AjusteInstrumentoEvaluacion[]
}

export interface AjusteCapacidadEvaluacion {
  capacidad_id: number
  nombre: string
  abreviatura: string | null
  peso: number
  desempenos: AjusteDesempenoEvaluacion[]
}

export interface AjusteProgramacionCompetencia {
  programacion_competencia_id: number
  competencia_id: number
  nombre: string
  es_transversal?: boolean
  seleccionada: boolean
  capacidades: AjusteCapacidadEvaluacion[]
}

export interface EvaluacionAjustes {
  programaciones: AjusteProgramacionCompetencia[]
}

export interface RegistroEvaluacion {
  grupo_id: number
  periodo_id: number
  periodo: string
  estudiantes: EstudianteRoster[]
  evidencias: EvidenciaEvaluacion[]
}

// ── Convivencia ──

export interface IncidenteConvivencia {
  incidente_id: number
  estudiante_id: number
  nombre_completo: string
  aula_id: number
  aula: string
  fecha: string
  categoria: string
  tipo: string
  descripcion: string
  lugar: string | null
  decision_docente: string | null
  estado: string
  derivado_a: string | null
  fecha_derivacion: string | null
  motivo_derivacion: string | null
  requiere_derivacion: boolean
}

// ── Tutoría (solo cargo Tutor) ──

export interface PlanTutorial {
  pta_id: number
  aula_id: number
  diagnostico: string | null
  objetivos: string | null
  actividades: string | null
  cronograma: string | null
  estado: string | null
  fecha: string | null
}

export interface PtaRespuesta {
  aula_id: number
  aula: string
  pta: PlanTutorial | null
}

export interface RegistroTutoria {
  registro_id: number
  fecha: string
  tipo: string
  estudiante_id: number | null
  nombre_completo: string | null
  tema: string
  descripcion: string | null
}

export interface Citacion {
  citacion_id: number
  estudiante_id: number
  nombre_completo: string
  fecha: string
  hora: string | null
  lugar: string | null
  motivo: string
  estado: string
  observaciones: string | null
}

export const docenteApi = {
  // ── Hoy ──
  inicio: () => postDocente<InicioDocente>('/docente/inicio'),

  // ── Mis Secciones ──
  grupos: () => postDocente<GrupoDocente[]>('/docente/grupos'),
  gruposTutor: () => postDocente<GrupoDocente[]>('/docente/grupos-tutor'),

  // ── Evaluación de Enfoques Transversales (solo cargo Tutor) ──
  tutorEnfoquesAulas: () =>
    postDocente<AulaTutor[]>('/docente/tutor/enfoques-transversales/aulas'),
  tutorEnfoquesMatriz: (aulaId: number, periodoId: number) =>
    postDocente<MatrizEnfoquesTransversales>('/docente/tutor/enfoques-transversales/matriz', {
      aula_id: aulaId,
      periodo_id: periodoId,
    }),
  tutorEnfoquesGuardar: (
    aulaId: number,
    periodoId: number,
    items: Array<{
      estudiante_id: number
      enfoque_id: number
      valoracion: ValoracionEnfoque | null
    }>,
  ) =>
    postDocente<{ guardadas: number }>('/docente/tutor/enfoques-transversales/guardar', {
      aula_id: aulaId,
      periodo_id: periodoId,
      items,
    }),
  horario: () => postDocente<DetalleHorario[]>('/docente/horario'),
  roster: (grupoId: number) =>
    postDocente<{ grupo: GrupoRoster; estudiantes: EstudianteRoster[] }>('/docente/roster', {
      grupo_id: grupoId,
    }),
  notas: (grupoId: number) => postDocente<NotaDocente[]>('/docente/notas', { grupo_id: grupoId }),
  resumen: (grupoId: number) => postDocente<ResumenSeccion>('/docente/resumen', { grupo_id: grupoId }),

  // ── Evaluación · selector de periodo ──
  periodos: () => postDocente<PeriodoDocente[]>('/docente/periodos'),

  // ── Asistencia ──
  asistenciaDia: (horarioDetalleId: number, fecha: string) =>
    postDocente<AsistenciaDia>('/docente/asistencia-dia', {
      horario_detalle_id: horarioDetalleId,
      fecha,
    }),
  guardarAsistencia: (horarioDetalleId: number, fecha: string, items: ItemAsistencia[]) =>
    postDocente<{ sesion_id: number; registrados: number }>('/docente/asistencia-guardar', {
      horario_detalle_id: horarioDetalleId,
      fecha,
      items,
    }),
  historial: (page = 1, perPage = 15) =>
    postDocente<Paginated<HistorialAsistencia>>('/docente/asistencia-historial', { page, perPage }),
  asistenciaResumen: (mes: number, anio: number, grupoId?: number) =>
    postDocente<ResumenAsistenciaMes>('/docente/asistencia-resumen', {
      mes,
      anio,
      ...(grupoId ? { grupo_id: grupoId } : {}),
    }),
  asistenciaAvisos: () => postDocente<AvisoInasistencia[]>('/docente/asistencia-avisos'),
  asistenciaAvisoDerivar: (avisoId: number, motivo?: string) =>
    postDocente<{ aviso_id: number; estado: string; derivado_a: string | null }>(
      '/docente/asistencia-aviso-derivar',
      { aviso_id: avisoId, motivo },
    ),

  // ── Planificación ──
  curriculo: (grupoId: number) =>
    postDocente<CurriculoDocente>('/docente/curriculo', { grupo_id: grupoId }),
  programacionAnual: (grupoId: number) =>
    postDocente<ProgramacionAnualItem[]>('/docente/programacion-anual', { grupo_id: grupoId }),
  programacionAnualGuardar: (grupoId: number, items: ProgramacionAnualInput[]) =>
    postDocente<{ grupo_id: number; guardadas: number; retiradas: number }>(
      '/docente/programacion-anual-guardar',
      { grupo_id: grupoId, items },
    ),
  sesiones: (grupoId: number) =>
    postDocente<SesionClaseItem[]>('/docente/sesiones', { grupo_id: grupoId }),
  sesionGuardar: (input: SesionClaseInput) =>
    postDocente<{ sesion_id: number; grupo_id: number; estado: string }>(
      '/docente/sesion-guardar',
      { ...input },
    ),

  // ── Evaluación ──
  evaluacionRegistro: (grupoId: number, periodoId: number) =>
    postDocente<RegistroEvaluacion>('/docente/evaluacion-registro', {
      grupo_id: grupoId,
      periodo_id: periodoId,
    }),
  evaluacionValoracionGuardar: (
    elementoEvalucionId: number,
    items: Array<{
      estudiante_id: number
      nota?: number | null
      valoracion?: string | null
      observacion?: string | null
    }>,
  ) =>
    postDocente<{ elemento_evaluacion_id: number; registrados: number }>(
      '/docente/evaluacion-valoracion-guardar',
      { elemento_evaluacion_id: elementoEvalucionId, items },
    ),
  evaluacionAjustes: (grupoId: number, periodoId: number) =>
    postDocente<EvaluacionAjustes>('/docente/evaluacion-ajustes', {
      grupo_id: grupoId,
      periodo_id: periodoId,
    }),
  programacionCompetenciasGuardar: (input: {
    grupo_id: number
    periodo_id: number
    competencia_ids: number[]
  }) =>
    postDocente<{ grupo_id: number; periodo_id: number; programadas: number }>(
      '/docente/programacion-competencias-guardar',
      { ...input },
    ),
  evaluacionCopiarConfiguracion: (input: {
    grupo_id: number
    periodo_id: number
    periodo_origen_id: number
    sobrescribir?: boolean
  }) =>
    postDocente<{ periodo_id: number; periodo_origen_id: number; competencias: number }>(
      '/docente/evaluacion-copiar-configuracion',
      { ...input },
    ),
  evaluacionCapacidadGuardar: (input: {
    id?: number
    grupo_id: number
    periodo_id: number
    competencia_id: number
    nombre: string
    abreviatura?: string | null
    peso?: number | null
  }) =>
    postDocente<{ capacidad_id: number; nombre: string; abreviatura: string | null; peso: number }>(
      '/docente/evaluacion-capacidad-guardar',
      { ...input },
    ),
  evaluacionCapacidadEliminar: (input: {
    id: number
    grupo_id: number
    periodo_id: number
  }) => postDocente<null>('/docente/evaluacion-capacidad-eliminar', { ...input }),
  evaluacionDesempenoGuardar: (input: {
    id?: number
    grupo_id: number
    periodo_id: number
    capacidad_id: number
    nombre: string
    abreviatura?: string | null
    peso?: number | null
    grado_id?: number | null
    edad_desde?: number | null
    edad_hasta?: number | null
  }) =>
    postDocente<{ desempeno_id: number; nombre: string; abreviatura: string | null; peso: number }>(
      '/docente/evaluacion-desempeno-guardar',
      { ...input },
    ),
  evaluacionDesempenoEliminar: (input: {
    id: number
    grupo_id: number
    periodo_id: number
  }) => postDocente<null>('/docente/evaluacion-desempeno-eliminar', { ...input }),
  evaluacionInstrumentoGuardar: (input: {
    id?: number
    grupo_id: number
    periodo_id: number
    desempeno_id: number
    nombre: string
    abreviatura?: string | null
    peso?: number | null
  }) =>
    postDocente<{ instrumento_id: number; nombre: string; abreviatura: string | null; peso: number }>(
      '/docente/evaluacion-instrumento-guardar',
      { ...input },
    ),
  evaluacionInstrumentoEliminar: (input: {
    id: number
    grupo_id: number
    periodo_id: number
  }) => postDocente<null>('/docente/evaluacion-instrumento-eliminar', { ...input }),

  // ── Convivencia ──
  convivenciaListar: (filtro: { aula_id?: number; estado?: string; categoria?: string } = {}) =>
    postDocente<IncidenteConvivencia[]>('/docente/convivencia-listar', { ...filtro }),
  convivenciaGuardar: (input: {
    id?: number
    aula_id: number
    estudiante_id: number
    fecha: string
    categoria: string
    tipo: string
    descripcion: string
    lugar?: string | null
    decision_docente?: string | null
    estado?: string | null
  }) =>
    postDocente<{ incidente_id: number; estado: string }>('/docente/convivencia-guardar', {
      ...input,
    }),
  convivenciaDerivar: (incidenteId: number, derivadoA: string, motivo: string) =>
    postDocente<{ incidente_id: number; estado: string; derivado_a: string }>(
      '/docente/convivencia-derivar',
      { incidente_id: incidenteId, derivado_a: derivadoA, motivo_derivacion: motivo },
    ),

  // ── Tutoría (403 si no es tutor del aula) ──
  tutoriaPta: (aulaId: number) => postDocente<PtaRespuesta>('/docente/tutoria-pta', { aula_id: aulaId }),
  tutoriaPtaGuardar: (input: {
    aula_id: number
    diagnostico?: string | null
    objetivos?: string | null
    actividades?: string | null
    cronograma?: string | null
    estado?: string | null
    fecha?: string | null
  }) => postDocente<PlanTutorial>('/docente/tutoria-pta-guardar', { ...input }),
  tutoriaRegistros: (aulaId: number) =>
    postDocente<RegistroTutoria[]>('/docente/tutoria-registros', { aula_id: aulaId }),
  tutoriaRegistroGuardar: (input: {
    id?: number
    aula_id: number
    fecha: string
    tipo: string
    estudiante_id?: number | null
    tema: string
    descripcion?: string | null
  }) => postDocente<{ registro_id: number }>('/docente/tutoria-registro-guardar', { ...input }),
  citaciones: (aulaId: number) => postDocente<Citacion[]>('/docente/citaciones', { aula_id: aulaId }),
  citacionGuardar: (input: {
    id?: number
    aula_id: number
    estudiante_id: number
    fecha: string
    hora?: string | null
    lugar?: string | null
    motivo: string
    estado?: string | null
    observaciones?: string | null
  }) =>
    postDocente<{ citacion_id: number; estado: string }>('/docente/citacion-guardar', { ...input }),
  citacionEstado: (citacionId: number, estado: string, observaciones?: string | null) =>
    postDocente<{ citacion_id: number; estado: string }>('/docente/citacion-estado', {
      citacion_id: citacionId,
      estado,
      observaciones,
    }),
}

/** Fecha local en formato ISO (YYYY-MM-DD) para el campo de fecha. */
export function fechaHoy(): string {
  const hoy = new Date()
  const mes = String(hoy.getMonth() + 1).padStart(2, '0')
  const dia = String(hoy.getDate()).padStart(2, '0')
  return `${hoy.getFullYear()}-${mes}-${dia}`
}

/** Hora `HH:MM` de un valor `HH:MM:SS` devuelto por la API. */
export function horaCorta(valor: string | null | undefined): string {
  return valor ? valor.slice(0, 5) : '-'
}

// ─────────────────────── Pagos / Comprobantes ───────────────────────

export interface PagoComprobante {
  id: number
  tipo_documento: string | null
  serie: string | null
  correlativo: string | null
  fecha_emision: string | null
  subtotal: number
  descuento: number
  total: number
  moneda: string
  estado: string | null
  formato: string | null
  observacion: string | null
  ruta_pdf: string | null
}

export interface PagoComprobanteDetalle {
  id: number
  descripcion: string | null
  cantidad: number
  precio_unitario: number
  descuento: number
  importe: number
}

export interface PagoComprobanteData {
  pago: {
    id: number
    codigo_pago: string | null
    fecha_pago: string | null
    monto_total: number
    medio_pago: string | null
    numero_operacion: string | null
    observacion: string | null
    estado: string | null
  }
  estudiante: {
    id: number
    codigo_estudiante: string | null
    dni: string | null
    nombres: string | null
    apellidos: string | null
  } | null
  institucion: {
    id: number
    ruc: string | null
    razon_social: string | null
    nombre_comercial: string | null
    direccion: string | null
    telefono: string | null
    correo: string | null
    logo_url: string | null
  } | null
  comprobante: PagoComprobante | null
  detalles: PagoComprobanteDetalle[]
}

export const pagoApi = {
  comprobante: async (pagoId: number): Promise<PagoComprobanteData> => {
    const { data } = await http.post<Envelope<PagoComprobanteData>>('/tesoreria/pago/comprobante', {
      pago_id: pagoId,
    })
    return data.data
  },
  emitirComprobante: async (payload: {
    pago_id: number
    tipo_documento?: 'boleta' | 'factura'
  }): Promise<PagoComprobanteData> => {
    const { data } = await http.post<Envelope<PagoComprobanteData>>(
      '/tesoreria/pago/emitir-comprobante',
      payload,
    )
    return data.data
  },
}

// ───────────────────── Preinscripcion publica ─────────────────────

export interface SolicitudResumen {
  codigo_solicitud: string
  estado_nombre: string
  fecha_solicitud: string
  /** Datos para el consentimiento (check-dni los incluye). */
  estudiante?: string
  dni?: string
  apoderado?: string
  dni_apoderado?: string
}

export interface ResultadoCheck {
  existe: boolean
  solicitud?: SolicitudResumen
}

export interface ResultadoRegistro {
  codigo_solicitud: string
  fecha_solicitud: string
}

/** Consulta publica: ya existe una preinscripcion con este DNI? */
export async function checkDni(dni: string): Promise<ResultadoCheck> {
  const { data } = await http.post<Envelope<ResultadoCheck>>('/preinscripcion/check-dni', { dni })
  return data.data
}

export interface RepGuardado {
  rep_tipo_documento: string
  rep_apellido_paterno: string
  rep_apellido_materno: string
  rep_nombres: string
  rep_sexo: string
  rep_fecha_nacimiento: string | null
  rep_lengua_materna: string
  rep_segunda_lengua: string
  rep_autoidentificacion_etnica: string
  parentesco: string
  rep_direccion: string
  rep_departamento: string
  rep_provincia: string
  rep_distrito: string
  vive_con_estudiante: boolean | null
  rep_celular: boolean | null
  rep_numero_celular: string
  rep_email: string
}

export interface ResultadoRepDni {
  existe: boolean
  representante?: RepGuardado
}

/** Consulta publica: datos guardados del representante por DNI. */
export async function checkRepDni(dni: string): Promise<ResultadoRepDni> {
  const { data } = await http.post<Envelope<ResultadoRepDni>>('/preinscripcion/check-rep-dni', { dni })
  return data.data
}

/** Registra la preinscripcion completa (publico, sin token; throttle 10/min). */
export async function registrarPreinscripcion(payload: Record<string, unknown>): Promise<ResultadoRegistro> {
  const { data } = await http.post<Envelope<ResultadoRegistro>>('/preinscripcion/store', payload)
  return data.data
}

const BOOLEANOS_PREINSCRIPCION = new Set([
  'tiene_discapacidad',
  'certificado_discapacidad',
  'tiene_dispositivos',
  'tiene_internet',
  'vive_con_estudiante',
  'rep_celular',
  'estudio_previo',
])

const NUMERICOS_PREINSCRIPCION = new Set(['numero_hermanos'])

/** Apellidos que el formulario pide por separado y el backend recibe unidos. */
const PARTES_APELLIDOS = new Set([
  'apellido_paterno',
  'apellido_materno',
  'rep_apellido_paterno',
  'rep_apellido_materno',
])

function apellidosUnidos(paterno: string, materno: string): string | null {
  const unidos = [paterno, materno]
    .map((parte) => parte.trim())
    .filter(Boolean)
    .join(' ')
  return unidos === '' ? null : unidos
}

/**
 * Convierte el estado del formulario en el payload del backend:
 * '' -> null, '1'/'0' -> boolean, numericos -> number, apellidos unidos.
 */
export function buildPayload(form: object): Record<string, unknown> {
  const raw = form as Record<string, unknown>
  const payload: Record<string, unknown> = {}

  for (const [campo, valor] of Object.entries(raw)) {
    if (typeof valor !== 'string') continue
    if (PARTES_APELLIDOS.has(campo)) continue

    if (BOOLEANOS_PREINSCRIPCION.has(campo)) {
      payload[campo] = valor === '1' ? '1' : valor === '0' ? '0' : null
      continue
    }

    if (NUMERICOS_PREINSCRIPCION.has(campo)) {
      payload[campo] = valor.trim() === '' ? null : Number(valor)
      continue
    }

    const texto = valor.trim()
    payload[campo] = texto === '' ? null : texto
  }

  const apellidoPaterno = String(raw.apellido_paterno ?? '')
  const apellidoMaterno = String(raw.apellido_materno ?? '')
  const repApellidoPaterno = String(raw.rep_apellido_paterno ?? '')
  const repApellidoMaterno = String(raw.rep_apellido_materno ?? '')

  payload.apellidos = apellidosUnidos(apellidoPaterno, apellidoMaterno)
  payload.rep_apellidos = apellidosUnidos(repApellidoPaterno, repApellidoMaterno)
  payload.apellido_paterno = apellidoPaterno.trim() || null
  payload.apellido_materno = apellidoMaterno.trim() || null
  payload.rep_apellido_paterno = repApellidoPaterno.trim() || null
  payload.rep_apellido_materno = repApellidoMaterno.trim() || null

  const contactosRaw = Array.isArray(raw.contactos_emergencia) ? raw.contactos_emergencia : []
  const contactos = contactosRaw
    .filter((c): c is { nombre: string; celular: string; parentesco: string } => !!c && typeof c === 'object')
    .filter(
      (contacto) =>
        String(contacto.nombre ?? '').trim() !== '' ||
        String(contacto.celular ?? '').trim() !== '' ||
        String(contacto.parentesco ?? '').trim() !== '',
    )
    .map((contacto) => ({
      nombre: String(contacto.nombre ?? '').trim(),
      celular: String(contacto.celular ?? '').trim(),
      parentesco: String(contacto.parentesco ?? '').trim(),
    }))
  payload.contactos_emergencia = contactos.length > 0 ? contactos : null

  return payload
}

// ──────────────────────── Horario ─────────────────────────

export type { Curso, Grado, Nivel }

export interface Seccion {
  id: number
  nombre: string
}

export interface Aula {
  id: number
  grado_id: number
  anio_lectivo_id: number | null
  nombre: string
  codigo: string
  turno: string | null
  grado?: Grado & { nivel?: Nivel }
  seccion?: Seccion
}

export interface AreaAcademica {
  id: number
  grado_id: number
  area_curricular_id: number | null
  nombre: string
  codigo: string | null
  activo: boolean
  grado?: Grado & { nivel?: Nivel }
  cursos?: Curso[]
  cursos_nombres?: string[]
  cursos_texto?: string
  horas_semanales?: number | null
  competencias_nombres?: string[]
}

export interface CargaAcademica {
  id: number
  area_academica_id: number
  horas_semanales: number
  area_academica?: AreaAcademica
}

/** Docente del horario: proyeccion minima del usuario del sistema. */
export type Docente = Pick<
  Usuario,
  'id' | 'nombres' | 'apellido_paterno' | 'apellido_materno'
>

export interface Grupo {
  id: number
  aula_id: number
  curso_id: number
  docente_id: number | null
  curso?: Curso
  docente?: Docente
}

export interface DiaSemana {
  id: number
  nombre: string
  orden: number
  laborable: boolean
}

export interface BloqueHorario {
  id: number
  nombre: string
  hora_inicio: string
  hora_fin: string
  orden: number
  nivel?: string | null
  tipo?: string | null
  activo?: boolean
}

export interface Disponibilidad {
  id: number
  docente_id?: number
  curso_id?: number
  dia_semana_id: number
  bloque_horario_id: number
  disponible: boolean
}

export interface SlotDisponibilidad {
  dia_semana_id: number
  bloque_horario_id: number
  disponible: boolean
}

export interface OcupacionHorario {
  dia_semana_id: number
  bloque_horario_id: number
  aula_id: number
  aula: string
  curso?: string
  docente?: string | null
}

export interface VerificacionCurso {
  carga_id: number
  area_academica_id: number
  curso_id: number
  curso: string
  horas_semanales: number
  grupo_id: number | null
  docente_id: number | null
  docente: string | null
}

export interface VerificacionProblema {
  tipo: string
  nivel: 'error' | 'advertencia'
  mensaje: string
}

export interface Verificacion {
  aula: {
    id: number
    nombre: string
    codigo: string
    turno: string | null
    grado_id: number
    grado: string | null
    nivel: string | null
    seccion: string | null
  }
  dias_laborables: Array<{ id: number; nombre: string; orden: number }>
  bloques: Array<{
    id: number
    nombre: string
    hora_inicio: string
    hora_fin: string
    tipo?: string | null
    orden?: number
  }>
  capacidad: number
  total_horas: number
  cursos: VerificacionCurso[]
  docentes: Array<{
    docente_id: number
    docente: string
    horas: number
    aulas?: number
    cursos: number
  }>
  problemas: VerificacionProblema[]
  completo: boolean
}

export interface HorarioResumen {
  id: number
  tipo: string
  estado: string
  fecha_generacion: string | null
  observacion: string | null
}

export interface HorarioDetalleGrilla {
  id: number
  dia_semana_id: number
  bloque_horario_id: number
  grupo_id: number
  curso: string | null
  docente_id: number | null
  docente: string | null
  observacion: string | null
}

export interface GrillaGrupo {
  id: number
  curso_id: number
  curso: string
  docente_id: number | null
  docente: string | null
  horas_semanales: number
  asignadas: number
}

export interface Grilla {
  horario: HorarioResumen | null
  dias: Array<{ id: number; nombre: string; orden: number; laborable: boolean }>
  bloques: Array<{
    id: number
    nombre: string
    hora_inicio: string
    hora_fin: string
    orden: number
    tipo?: string | null
  }>
  detalles: HorarioDetalleGrilla[]
  grupos: GrillaGrupo[]
}

export interface PendienteMotivo {
  tipo: string
  cantidad: number
}

export interface VerificacionConjuntaAula {
  aula_id: number
  aula: string
  grado: string | null
  nivel: string | null
  seccion: string | null
  capacidad: number
  total_horas: number
  asignaturas: number
  docentes: number
  completo: boolean
  problemas: VerificacionProblema[]
}

export interface VerificacionConjunta {
  alcance: 'grado' | 'nivel'
  objetivo: { tipo: string; id: number; nombre: string }
  aulas: VerificacionConjuntaAula[]
  dias_laborables: Array<{ id: number; nombre: string; orden: number }>
  capacidad: number
  total_horas: number
  asignaturas: number
  docentes: Array<{
    docente_id: number
    docente: string
    horas: number
    aulas?: number
    cursos: number
  }>
  problemas: VerificacionProblema[]
  completo: boolean
}

export interface PendienteGeneracion {
  curso: string
  faltan: number
  motivos?: PendienteMotivo[]
  aula_id?: number
  aula?: string
}

export interface ResultadoGeneracion {
  horario: HorarioResumen & { aula?: Aula; anio_lectivo?: AnioLectivoResumen }
  asignados: number
  pendientes: PendienteGeneracion[]
  resumen: Verificacion
}

export interface ResultadoGeneracionConjunta {
  alcance: 'grado' | 'nivel'
  objetivo: { tipo: string; id: number; nombre: string }
  tipo: string
  total_aulas: number
  asignados: number
  horarios: Array<{
    aula_id: number
    aula: string
    seccion: string | null
    grado: string | null
    horario: HorarioResumen
    asignados: number
    pendientes: PendienteGeneracion[]
  }>
  pendientes: PendienteGeneracion[]
}

export const horarioApi = {
  niveles: () => fetchAll<Nivel>('nivel'),
  grados: (nivelId: number) =>
    fetchAll<Grado>('grado', { fields: [{ field: 'nivel_id', value: nivelId }] }),
  aulas: (gradoId: number, anioId: number) =>
    fetchAll<Aula>('aula', {
      fields: [
        { field: 'grado_id', value: gradoId },
        { field: 'anio_lectivo_id', value: anioId },
      ],
    }),
  cargas: (gradoId: number) =>
    fetchAll<CargaAcademica>('carga-academica', {
      sort: 'area_academica_id',
      fields: [{ field: 'grado_id', value: gradoId }],
    }),
  grupos: (aulaId: number) =>
    fetchAll<Grupo>('grupo', { sort: 'curso_id', fields: [{ field: 'aula_id', value: aulaId }] }),
  docentes: () =>
    fetchAll<Docente>('usuario', {
      sort: 'apellido_paterno',
      fields: [
        { field: 'rol_id', value: 7 },
        { field: 'activo', value: true },
      ],
    }),
  dias: () => fetchAll<DiaSemana>('dia-semana', { sort: 'orden' }),
  bloques: () => fetchAll<BloqueHorario>('bloque-horario', { sort: 'orden' }),
  disponibilidadDocente: (docenteId: number) =>
    fetchAll<Disponibilidad>('disponibilidad-docente', {
      fields: [{ field: 'docente_id', value: docenteId }],
    }),
  disponibilidadAsignatura: (cursoId: number) =>
    fetchAll<Disponibilidad>('disponibilidad-asignatura', {
      fields: [{ field: 'curso_id', value: cursoId }],
    }),

  verificar: async (anioLectivoId: number, aulaId: number): Promise<Verificacion> => {
    const { data } = await http.post<Envelope<Verificacion>>('/academico/horario/verificar', {
      anio_lectivo_id: anioLectivoId,
      aula_id: aulaId,
    })
    return data.data
  },

  generar: async (payload: {
    anio_lectivo_id: number
    aula_id: number
    tipo: 'oficial' | 'provisional'
    reemplazar?: boolean
  }): Promise<ResultadoGeneracion> => {
    const { data } = await http.post<Envelope<ResultadoGeneracion>>(
      '/academico/horario/generar',
      payload,
    )
    return data.data
  },

  verificarConjunto: async (payload: {
    anio_lectivo_id: number
    grado_id?: number
    nivel_id?: number
  }): Promise<VerificacionConjunta> => {
    const { data } = await http.post<Envelope<VerificacionConjunta>>(
      '/academico/horario/verificar-conjunto',
      payload,
    )
    return data.data
  },

  generarConjunto: async (payload: {
    anio_lectivo_id: number
    grado_id?: number
    nivel_id?: number
    tipo: 'oficial' | 'provisional'
    reemplazar?: boolean
  }): Promise<ResultadoGeneracionConjunta> => {
    const { data } = await http.post<Envelope<ResultadoGeneracionConjunta>>(
      '/academico/horario/generar-conjunto',
      payload,
    )
    return data.data
  },

  grilla: async (
    anioLectivoId: number,
    aulaId: number,
    tipo?: 'oficial' | 'provisional',
  ): Promise<Grilla> => {
    const { data } = await http.post<Envelope<Grilla>>('/academico/horario/grilla', {
      anio_lectivo_id: anioLectivoId,
      aula_id: aulaId,
      tipo,
    })
    return data.data
  },

  asignar: async (payload: {
    horario_id: number
    grupo_id: number
    dia_semana_id: number
    bloque_horario_id: number
  }): Promise<HorarioDetalleGrilla> => {
    const { data } = await http.post<Envelope<HorarioDetalleGrilla>>(
      '/academico/horario/asignar',
      payload,
    )
    return data.data
  },

  quitar: async (detalleId: number): Promise<void> => {
    await http.post<Envelope<null>>('/academico/horario/quitar', { detalle_id: detalleId })
  },

  guardarDisponibilidadDocente: async (docenteId: number, slots: SlotDisponibilidad[]) => {
    const { data } = await http.post<Envelope<{ docente_id: number; no_disponibles: number }>>(
      '/academico/horario/disponibilidad-docente',
      { docente_id: docenteId, slots },
    )
    return data.data
  },

  guardarDisponibilidadAsignatura: async (
    cursoId: number,
    slots: SlotDisponibilidad[],
  ) => {
    const { data } = await http.post<
      Envelope<{ curso_id: number; no_disponibles: number }>
    >('/academico/horario/disponibilidad-asignatura', {
      curso_id: cursoId,
      slots,
    })
    return data.data
  },

  guardarDiasLaborables: async (dias: Array<{ id: number; laborable: boolean }>) => {
    const { data } = await http.post<Envelope<Array<{ id: number; nombre: string; laborable: boolean }>>>(
      '/academico/horario/dias-laborables',
      { dias },
    )
    return data.data
  },
}


