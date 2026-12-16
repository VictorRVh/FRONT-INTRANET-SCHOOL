import { http } from '@/lib/http'
import type { Envelope } from '@/lib/types'
import type { PreinscripcionForm } from './types'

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

/** Consulta pública: ¿ya existe una preinscripción con este DNI? */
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

/** Consulta pública: datos guardados del representante por DNI. */
export async function checkRepDni(dni: string): Promise<ResultadoRepDni> {
  const { data } = await http.post<Envelope<ResultadoRepDni>>('/preinscripcion/check-rep-dni', { dni })
  return data.data
}

/** Registra la preinscripción completa (público, sin token; throttle 10/min). */
export async function registrarPreinscripcion(payload: Record<string, unknown>): Promise<ResultadoRegistro> {
  const { data } = await http.post<Envelope<ResultadoRegistro>>('/preinscripcion/store', payload)
  return data.data
}

const BOOLEANOS = new Set([
  'tiene_discapacidad',
  'certificado_discapacidad',
  'tiene_dispositivos',
  'tiene_internet',
  'vive_con_estudiante',
  'rep_celular',
  'estudio_previo',
])

const NUMERICOS = new Set(['numero_hermanos'])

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
 * '' → null, '1'/'0' → boolean, numéricos → number, apellidos unidos.
 */
export function buildPayload(form: PreinscripcionForm): Record<string, unknown> {
  const payload: Record<string, unknown> = {}

  for (const [campo, valor] of Object.entries(form)) {
    if (typeof valor !== 'string') continue
    if (PARTES_APELLIDOS.has(campo)) continue

    if (BOOLEANOS.has(campo)) {
      // '1'/'0' (string) y no booleano JSON: required_if del backend compara
      // estricto con booleanos y no dispararía. Null = sin responder.
      payload[campo] = valor === '1' ? '1' : valor === '0' ? '0' : null
      continue
    }

    if (NUMERICOS.has(campo)) {
      payload[campo] = valor.trim() === '' ? null : Number(valor)
      continue
    }

    const texto = valor.trim()
    payload[campo] = texto === '' ? null : texto
  }

  payload.apellidos = apellidosUnidos(form.apellido_paterno, form.apellido_materno)
  payload.rep_apellidos = apellidosUnidos(form.rep_apellido_paterno, form.rep_apellido_materno)
  payload.apellido_paterno = form.apellido_paterno.trim() || null
  payload.apellido_materno = form.apellido_materno.trim() || null
  payload.rep_apellido_paterno = form.rep_apellido_paterno.trim() || null
  payload.rep_apellido_materno = form.rep_apellido_materno.trim() || null

  const contactos = form.contactos_emergencia
    .filter(
      (contacto) =>
        contacto.nombre.trim() !== '' ||
        contacto.celular.trim() !== '' ||
        contacto.parentesco.trim() !== '',
    )
    .map((contacto) => ({
      nombre: contacto.nombre.trim(),
      celular: contacto.celular.trim(),
      parentesco: contacto.parentesco.trim(),
    }))
  payload.contactos_emergencia = contactos.length > 0 ? contactos : null

  return payload
}
