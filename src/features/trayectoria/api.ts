import { http } from '@/lib/http'
import type { Envelope } from '@/lib/types'

export interface UbicacionTrayectoria {
  aula_id: number
  aula: string
  aula_codigo: string | null
  turno: string | null
  grado_id: number
  grado: string | null
  nivel_id: number | null
  nivel: string | null
  seccion_id: number
  seccion: string | null
  anio_lectivo_id: number
}

export interface EstudianteTrayectoria {
  id: number
  codigo_estudiante: string | null
  dni: string | null
  nombres: string
  apellidos: string
  nombre_completo: string
  fecha_nacimiento: string | null
  sexo: string | null
  estado: string | null
  estado_etiqueta: string | null
}

export interface MatriculaTrayectoria {
  id: number
  codigo_matricula: string | null
  estado: string | null
  estado_etiqueta: string | null
  es_vigente: boolean
  tipo_matricula: string | null
  fecha_matricula: string | null
  fecha_inicio: string | null
  fecha_fin: string | null
  observacion: string | null
  periodo_id: number
  periodo: {
    id: number
    nombre: string
    numero: number
    fecha_inicio: string | null
    fecha_fin: string | null
    anio_lectivo_id: number
  } | null
  anio_lectivo_id: number | null
  anio_lectivo: { id: number; nombre: string } | null
  nivel_id: number | null
  nivel: string | null
  grado_id: number | null
  grado: string | null
  seccion_id: number | null
  seccion: string | null
  aula_id: number | null
  aula: string | null
  ubicacion: UbicacionTrayectoria | null
}

export interface UsuarioResponsable {
  id: number
  nombre: string
  email?: string | null
}

export interface MovimientoTrayectoria {
  id: number
  matricula_id: number
  matricula: {
    id: number
    codigo_matricula: string | null
    anio_lectivo_id: number | null
  } | null
  fecha_movimiento: string | null
  tipo_movimiento_id: number | null
  tipo_movimiento_nombre: string | null
  tipo_movimiento: { id: number; nombre: string } | null
  categoria: string
  etiqueta: string
  estado_anterior: string | null
  situacion_anterior: string | null
  estado_nuevo: string | null
  situacion_nueva: string | null
  motivo: string | null
  documento_referencia: string | null
  observacion: string | null
  usuario_id: number | null
  usuario: UsuarioResponsable | null
  aula_origen_id: number | null
  aula_destino_id: number | null
  grado_origen_id: number | null
  grado_destino_id: number | null
  seccion_origen_id: number | null
  seccion_destino_id: number | null
  origen: UbicacionTrayectoria | null
  destino: UbicacionTrayectoria | null
  es_movimiento_inicial: boolean
}

export interface EgresoTrayectoria {
  id: number
  matricula_id: number | null
  fecha_egreso: string | null
  estado: string | null
  situacion: string
  etiqueta: string
  anio_lectivo_id: number | null
  anio_lectivo: { id: number; nombre: string } | null
  nivel: { id: number; nombre: string } | null
  grado: { id: number; nombre: string } | null
  observacion: string | null
  documento_referencia: string | null
  usuario: UsuarioResponsable | null
}

export interface ResultadoAcademicoTrayectoria {
  estado: string
  tipo: string
  etiqueta: string
  promedio_general: number | null
  cursos_totales: number
  cursos_aprobados: number
  cursos_desaprobados: number
  cursos_pendientes: number
  cursos_sin_datos: number
  completo: boolean
  mensaje: string
  situacion_academica: string
  promocion_estado: string | null
  promueve: boolean
  permanece: boolean
  recuperacion: boolean
  grado_actual: string | null
  grado_sugerido: string | null
  periodos: Array<{
    periodo_id: number
    nombre: string
    numero: number
    promedio: number | null
    cursos_evaluados: number
    cursos_con_promedio: number
  }>
  tiene_datos: boolean
}

export interface AnioTrayectoria {
  anio_lectivo_id: number
  anio_lectivo: { id: number; nombre: string } | null
  matricula_principal: MatriculaTrayectoria | null
  matriculas: MatriculaTrayectoria[]
  nivel_id: number | null
  nivel: string | null
  grado_id: number | null
  grado: string | null
  seccion_id: number | null
  seccion: string | null
  aula_id: number | null
  aula: string | null
  fecha_matricula: string | null
  fecha_inicio: string | null
  fecha_fin: string | null
  estado_matricula: string | null
  estado_matricula_etiqueta: string | null
  tipo_matricula: string | null
  resultado_academico: ResultadoAcademicoTrayectoria
  movimientos: MovimientoTrayectoria[]
  egresos: EgresoTrayectoria[]
  documentos: string[]
  observaciones: string[]
}

export interface SituacionActualTrayectoria {
  codigo: string
  etiqueta: string
  descripcion: string
  fecha: string | null
  es_vigente: boolean
  es_situacion_de_cierre: boolean
  ultima_matricula: MatriculaTrayectoria | null
  egreso: EgresoTrayectoria | null
  puede_reincorporar: boolean
}

export interface EventoTrayectoria {
  id: string | number
  fecha: string | null
  tipo_evento: 'matricula' | 'movimiento' | 'situacion' | 'resultado_academico'
  titulo: string
  descripcion: string | null
  anio_lectivo: { id: number; nombre: string } | null
  matricula?: MatriculaTrayectoria
  situacion?: EgresoTrayectoria
  resultado_academico?: ResultadoAcademicoTrayectoria
  categoria?: string
  estado_anterior?: string | null
  estado_nuevo?: string | null
  situacion_anterior?: string | null
  situacion_nueva?: string | null
  motivo?: string | null
  documento_referencia?: string | null
  observacion?: string | null
  origen?: UbicacionTrayectoria | null
  destino?: UbicacionTrayectoria | null
  usuario?: UsuarioResponsable | null
}

export interface CatalogoAccionTrayectoria {
  codigo: string
  etiqueta: string
  descripcion: string
  tipo: 'movimiento' | 'situacion' | 'matricula'
}

export interface TrayectoriaEstudiante {
  estudiante: EstudianteTrayectoria
  situacion_actual: SituacionActualTrayectoria
  matricula_vigente: MatriculaTrayectoria | null
  trayectoria: AnioTrayectoria[]
  movimientos: MovimientoTrayectoria[]
  egresos: EgresoTrayectoria[]
  linea_tiempo: EventoTrayectoria[]
  puede_reincorporar: boolean
  permite_operaciones: boolean
  catalogo_acciones: CatalogoAccionTrayectoria[]
}

export interface ConsultarTrayectoriaPayload {
  identificador?: string
  estudiante_id?: number
}

export interface RegistrarMovimientoTrayectoriaPayload {
  matricula_id: number
  accion: 'cambio_seccion' | 'cambio_grado' | 'cambio_nivel'
  aula_destino_id: number
  fecha?: string
  motivo: string
  documento_referencia: string
  observacion?: string
}

export interface RegistrarSituacionTrayectoriaPayload {
  matricula_id: number
  tipo:
    | 'retiro_voluntario'
    | 'traslado_institucion'
    | 'interrupcion_abandono'
    | 'culminacion'
    | 'fallecimiento'
  fecha?: string
  motivo: string
  documento_referencia: string
  observacion?: string
}

export interface AulaTrayectoria {
  id: number
  nombre: string
  codigo: string | null
  grado_id: number
  seccion_id: number
  anio_lectivo_id: number
  turno: string | null
  activo?: boolean
  grado?: {
    id: number
    nombre: string
    nivel_id: number
    nivel?: { id: number; nombre: string } | null
  } | null
  seccion?: { id: number; nombre: string } | null
}

export async function consultarTrayectoria(
  payload: ConsultarTrayectoriaPayload,
): Promise<TrayectoriaEstudiante> {
  const { data } = await http.post<Envelope<TrayectoriaEstudiante>>(
    '/academico/trayectoria-academica/consultar',
    payload,
  )
  return data.data
}

export async function registrarMovimientoTrayectoria(
  payload: RegistrarMovimientoTrayectoriaPayload,
): Promise<TrayectoriaEstudiante> {
  const { data } = await http.post<Envelope<TrayectoriaEstudiante>>(
    '/academico/trayectoria-academica/movimiento',
    payload,
  )
  return data.data
}

export async function registrarSituacionTrayectoria(
  payload: RegistrarSituacionTrayectoriaPayload,
): Promise<TrayectoriaEstudiante> {
  const { data } = await http.post<Envelope<TrayectoriaEstudiante>>(
    '/academico/trayectoria-academica/situacion',
    payload,
  )
  return data.data
}
