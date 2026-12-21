import { http } from '@/lib/http'
import type { Envelope } from '@/lib/types'

export type TipoProcesoMatricula = 'antiguo' | 'nuevo' | 'sin_registro'

export interface EstudianteMatricula {
  id: number
  codigo_estudiante: string | null
  dni: string
  nombres: string
  apellidos: string
  nombre_completo: string
  fecha_nacimiento: string | null
  sexo: string | null
  direccion: string | null
  telefono: string | null
  email: string | null
  estado: string | null
}

export interface GradoMatricula {
  id: number
  nombre: string
  codigo: string | null
  orden: number
  nivel_id: number
  nivel: { id: number; nombre: string; orden: number } | null
}

export interface CursoMatricula {
  id: number
  nombre: string
  codigo: string | null
}

export interface NotaPreviaMatricula {
  periodo_id: number
  curso_id: number
  calificacion: number
}

export interface PeriodoMatricula {
  id: number
  nombre: string
  numero: number
  fecha_inicio: string | null
  fecha_fin: string | null
  anio_lectivo_id: number
  anio_lectivo: { id: number; nombre: string } | null
}

export interface MatriculaResumen {
  id: number
  codigo_matricula: string | null
  estado: string | null
  tipo_matricula: string | null
  fecha_matricula: string | null
  fecha_inicio: string | null
  fecha_fin: string | null
  observacion: string | null
  periodo: PeriodoMatricula | null
  aula: {
    id: number
    nombre: string
    codigo: string | null
    turno: string | null
    grado_id: number
    seccion_id: number
    anio_lectivo_id: number
  } | null
  grado: GradoMatricula | null
  seccion: { id: number; nombre: string } | null
}

export interface PostulacionMatricula {
  id: number
  codigo_admision: string
  estado: string | null
  admitida: boolean
  nivel: string | null
  grado: string | null
  anio_lectivo: string | null
  turno_solicitado: string | null
  tipo_ingreso: string | null
  modalidad: string | null
  fecha_postulacion: string | null
  estudiante_id: number | null
  preinscripcion_id: number | null
}

export interface PreinscripcionMatricula {
  id: number
  codigo_solicitud: string
  estado: string | null
  estado_nombre: string | null
  nivel: string | null
  grado: string | null
  anio_lectivo: string | null
  turno_solicitado: string | null
}

export interface SeccionDisponibleMatricula {
  id: number
  nombre: string
  aula_id: number | null
  aula_nombre: string
  turno: string | null
  vacantes: number | null
  matriculados: number
  disponibles: number | null
  disponible: boolean
}

export interface TesoreriaPagoMatricula {
  concepto_pago_id: number
  concepto: string
  monto: number
  moneda: string
}

export interface TesoreriaPensionMensual {
  concepto_pago_id: number
  concepto: string
  monto: number
  moneda: string
  mes_inicio: number
  anio_inicio: number
  mes_fin: number
  anio_fin: number
  desde: string
  hasta: string
  total_obligaciones: number
}

export interface TesoreriaMatricula {
  pago_matricula: TesoreriaPagoMatricula | null
  pension_mensual: TesoreriaPensionMensual | null
}

export interface ConsultaMatricula {
  encontrado: boolean
  tipo_proceso: TipoProcesoMatricula
  tipo_proceso_label: string
  alerta: string | null
  motivo_bloqueo: string | null
  puede_registrar: boolean
  estudiante: EstudianteMatricula | null
  situacion: {
    tiene_matriculas: boolean
    total_matriculas: number
    estado_matricula_anterior: string | null
    ultima_matricula: MatriculaResumen | null
    ultima_aprobada: MatriculaResumen | null
    resumen: string
  }
  matriculas: MatriculaResumen[]
  postulacion: PostulacionMatricula | null
  preinscripcion: PreinscripcionMatricula | null
  anio_lectivo: { id: number; nombre: string; activo: boolean } | null
  grado: GradoMatricula | null
  periodo: PeriodoMatricula | null
  periodos: PeriodoMatricula[]
  periodos_previos: PeriodoMatricula[]
  grados: GradoMatricula[]
  cursos: CursoMatricula[]
  secciones: SeccionDisponibleMatricula[]
  requiere_notas_previas: boolean
  ya_matriculado_periodo: boolean
  tesoreria: TesoreriaMatricula
}

export interface RegistrarMatriculaPayload {
  estudiante_id: number
  periodo_id: number
  grado_id: number
  seccion_id: number
  observacion?: string
  numero_voucher: string
  fecha_pago: string
  notas_previas?: NotaPreviaMatricula[]
}

export interface PagoMatriculaRegistrada {
  id: number
  codigo_pago: string | null
  fecha_pago: string | null
  monto_total: string | number
  numero_operacion: string | null
  estado: string | null
  concepto_pago?: { id: number; nombre: string } | null
  comprobantes_pago?: Array<{
    id: number
    tipo_documento?: string | null
    serie: string | null
    correlativo: string | null
    total: string | number
  }>
}

export interface ObligacionPagoRegistrada {
  id: number
  mes: number
  anio: number
  monto: string | number
  fecha_vencimiento: string | null
  estado: string | null
}

export interface MatriculaRegistrada {
  id: number
  codigo_matricula: string | null
  estado: string | null
  tipo_matricula: string | null
  aula: {
    id: number
    nombre: string
    grado?: GradoMatricula | null
    seccion?: { id: number; nombre: string } | null
  } | null
  pagos?: PagoMatriculaRegistrada[]
  obligaciones_pago?: ObligacionPagoRegistrada[]
}

export async function consultarEstudianteMatricula(
  dni: string,
  periodoId?: number,
): Promise<ConsultaMatricula> {
  const { data } = await http.post<Envelope<ConsultaMatricula>>(
    '/academico/matricula/consultar-estudiante',
    periodoId ? { dni, periodo_id: periodoId } : { dni },
  )
  return data.data
}

export async function registrarMatricula(
  payload: RegistrarMatriculaPayload,
): Promise<MatriculaRegistrada> {
  const { data } = await http.post<Envelope<MatriculaRegistrada>>(
    '/academico/matricula/registrar',
    payload,
  )
  return data.data
}
