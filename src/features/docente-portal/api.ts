import { http } from '@/lib/http'
import type { Envelope, Paginated } from '@/lib/types'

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

export interface InicioDocente {
  fecha: string
  anio_lectivo: string
  total_grupos: number
  sesiones_hoy: SesionHoy[]
  asistencia_pendiente: number
  entregas_por_revisar: number
}

export interface GrupoDocente {
  grupo_id: number
  codigo: string
  nombre: string
  curso: string
  aula: string
  anio_lectivo: string
  total_estudiantes: number
  sesiones_semana: number
  estado: string
}

export interface GrupoRoster {
  grupo_id: number
  nombre: string
  curso: string
  aula: string
  total_estudiantes: number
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

export interface SesionPlanilla {
  horario_detalle_id: number
  grupo_id: number
  curso: string
  grupo: string
  aula: string
  bloque: string
  hora_inicio: string
  hora_fin: string
}

export interface Planilla {
  fecha: string
  sesion_id: number | null
  registrada: boolean
  fecha_registro: string | null
  sesion: SesionPlanilla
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

async function post<T>(ruta: string, body: Record<string, unknown> = {}): Promise<T> {
  const { data } = await http.post<Envelope<T>>(ruta, body)
  return data.data
}

export const docenteApi = {
  inicio: () => post<InicioDocente>('/docente/inicio'),
  grupos: () => post<GrupoDocente[]>('/docente/grupos'),
  horario: () => post<DetalleHorario[]>('/docente/horario'),
  roster: (grupoId: number) =>
    post<{ grupo: GrupoRoster; estudiantes: EstudianteRoster[] }>('/docente/roster', {
      grupo_id: grupoId,
    }),
  notas: (grupoId: number) => post<NotaDocente[]>('/docente/notas', { grupo_id: grupoId }),
  planilla: (horarioDetalleId: number, fecha: string) =>
    post<Planilla>('/docente/asistencia-planilla', {
      horario_detalle_id: horarioDetalleId,
      fecha,
    }),
  guardarPlanilla: (horarioDetalleId: number, fecha: string, items: ItemAsistencia[]) =>
    post<{ sesion_id: number; registrados: number }>('/docente/asistencia-guardar', {
      horario_detalle_id: horarioDetalleId,
      fecha,
      items,
    }),
  historial: (page = 1, perPage = 15) =>
    post<Paginated<HistorialAsistencia>>('/docente/asistencia-historial', { page, perPage }),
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
  return valor ? valor.slice(0, 5) : '—'
}
