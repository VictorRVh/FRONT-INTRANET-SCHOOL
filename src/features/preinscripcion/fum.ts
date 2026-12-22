import { createEmptyForm } from '@/features/preinscripcion-publica/types'
import type { PreinscripcionForm } from '@/features/preinscripcion-publica/types'
import type { Credenciales } from './credencialesPdf'
import {
  validarAcademica,
  validarDomicilio,
  validarEstudiante,
  validarFamiliar,
  validarRepresentante,
  validarServicio,
  validarVerificacion,
} from '@/features/preinscripcion-publica/validacion'

/** Resumen del comprobante emitido al confirmar la secretaría. */
export interface ComprobanteEmitido {
  comprobante?: {
    tipo_documento?: string | null
    serie?: string | null
    correlativo?: string | null
    fecha_emision?: string | null
    total?: number
    moneda?: string | null
    estado?: string | null
  } | null
  pago?: {
    codigo_pago?: string | null
    numero_operacion?: string | null
    monto_total?: number
    medio_pago?: string | null
  } | null
}

export interface GeneracionCuenta {
  cuenta_nueva: boolean
  credenciales: Credenciales
  comprobante?: ComprobanteEmitido | null
  pago?: unknown
  postulacion?: unknown
}

type Registro = Record<string, unknown>

function texto(valor: unknown): string {
  if (valor === null || valor === undefined) return ''
  if (typeof valor === 'boolean') return valor ? '1' : '0'
  return String(valor)
}

/** Convierte un registro del endpoint view en el modelo controlado compartido. */
export function registroAForm(registro: Registro): PreinscripcionForm {
  const base = createEmptyForm(texto(registro.anio_lectivo) || anioLectivo())
  const campos = Object.keys(base) as (keyof PreinscripcionForm)[]
  const datos: Record<string, unknown> = { ...registro }

  for (const campo of campos) {
    if (campo === 'contactos_emergencia') continue
    const valor = datos[campo]
    if (valor !== undefined && valor !== null) {
      ;(base[campo] as unknown) =
        campo.endsWith('fecha_nacimiento') && typeof valor === 'string' ? valor.slice(0, 10) : texto(valor)
    }
  }

  const contactos = registro.contactos_emergencia
  if (Array.isArray(contactos)) {
    base.contactos_emergencia = contactos.slice(0, 4).map((item) => {
      const contacto = (item ?? {}) as Registro
      return {
        nombre: texto(contacto.nombre),
        celular: texto(contacto.celular),
        parentesco: texto(contacto.parentesco),
      }
    })
  }
  if (base.contactos_emergencia.length === 0) {
    base.contactos_emergencia = [{ nombre: '', celular: '', parentesco: '' }]
  }
  return base
}

export function etapaInicial(registro: Registro): number {
  const form = registroAForm(registro)
  const revisiones = [
    { ...validarVerificacion(form), ...validarEstudiante(form) },
    validarDomicilio(form),
    validarFamiliar(form),
    validarRepresentante(form),
    { ...validarServicio(form), ...validarAcademica(form) },
  ]
  const primerIncompleto = revisiones.findIndex((errores) => Object.keys(errores).length > 0)
  if (primerIncompleto >= 0) return primerIncompleto
  if (!texto(registro.numero_voucher) || registro.monto_pago === null || registro.monto_pago === undefined) return 5
  return 5
}

export function anioLectivo(): string {
  const hoy = new Date()
  return String(hoy.getMonth() >= 6 ? hoy.getFullYear() + 1 : hoy.getFullYear())
}
