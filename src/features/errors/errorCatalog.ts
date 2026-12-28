import axios from 'axios'
import { retryAfterSeconds } from '@/lib/http'

export type CommonErrorKind =
  | 'badRequest'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'methodNotAllowed'
  | 'timeout'
  | 'conflict'
  | 'validation'
  | 'tooManyRequests'
  | 'internalError'
  | 'badGateway'
  | 'maintenance'
  | 'gatewayTimeout'
  | 'network'
  | 'chunkLoad'
  | 'errorBoundary'

export interface CommonErrorContent {
  code: string
  title: string
  description: string
  actionLabel: string
}

const CONTENT: Record<CommonErrorKind, CommonErrorContent> = {
  badRequest: {
    code: '400',
    title: 'Solicitud incorrecta',
    description: 'Los datos enviados no pudieron procesarse.',
    actionLabel: 'Volver',
  },
  unauthorized: {
    code: '401',
    title: 'Sesión no iniciada',
    description: 'Inicia sesión para continuar.',
    actionLabel: 'Iniciar sesión',
  },
  forbidden: {
    code: '403',
    title: 'Acceso restringido',
    description: 'No tienes permiso para acceder a esta sección.',
    actionLabel: 'Volver al inicio',
  },
  notFound: {
    code: '404',
    title: 'Página no encontrada',
    description: 'La dirección solicitada no existe.',
    actionLabel: 'Volver al inicio',
  },
  methodNotAllowed: {
    code: '405',
    title: 'Operación no permitida',
    description: 'Esta acción no está disponible.',
    actionLabel: 'Volver',
  },
  timeout: {
    code: '408',
    title: 'Solicitud agotada',
    description: 'La solicitud tardó demasiado. Inténtalo nuevamente.',
    actionLabel: 'Reintentar',
  },
  conflict: {
    code: '409',
    title: 'Datos en conflicto',
    description: 'Otro cambio ya afectó este recurso.',
    actionLabel: 'Reintentar',
  },
  validation: {
    code: '422',
    title: 'Datos no válidos',
    description: 'Revisa los datos enviados.',
    actionLabel: 'Volver',
  },
  tooManyRequests: {
    code: '429',
    title: 'Demasiadas solicitudes',
    description: 'Espera un momento antes de volver a intentar.',
    actionLabel: 'Reintentar',
  },
  internalError: {
    code: '500',
    title: 'Error del servidor',
    description: 'No se pudo completar la solicitud.',
    actionLabel: 'Reintentar',
  },
  badGateway: {
    code: '502',
    title: 'Respuesta incorrecta',
    description: 'El servidor recibió una respuesta no válida.',
    actionLabel: 'Reintentar',
  },
  maintenance: {
    code: '503',
    title: 'Servicio en mantenimiento',
    description: 'El sistema estará disponible nuevamente pronto.',
    actionLabel: 'Reintentar',
  },
  gatewayTimeout: {
    code: '504',
    title: 'Servidor sin respuesta',
    description: 'El servidor tardó demasiado en responder.',
    actionLabel: 'Reintentar',
  },
  network: {
    code: '',
    title: 'Sin conexión',
    description: 'No se pudo comunicar con el servidor. Verifica tu conexión.',
    actionLabel: 'Reintentar',
  },
  chunkLoad: {
    code: '',
    title: 'Vista no disponible',
    description: 'No se pudo cargar esta parte del sistema.',
    actionLabel: 'Recargar',
  },
  errorBoundary: {
    code: '',
    title: 'Error inesperado',
    description: 'No se pudo mostrar esta sección.',
    actionLabel: 'Recargar',
  },
}

export function commonErrorContent(kind: CommonErrorKind): CommonErrorContent {
  return CONTENT[kind]
}

export function httpErrorKind(error: unknown): CommonErrorKind {
  if (!axios.isAxiosError(error)) return 'internalError'
  if (!error.response) return 'network'

  switch (error.response.status) {
    case 400:
      return 'badRequest'
    case 401:
    case 419:
      return 'unauthorized'
    case 403:
      return 'forbidden'
    case 404:
      return 'notFound'
    case 405:
      return 'methodNotAllowed'
    case 408:
      return 'timeout'
    case 409:
      return 'conflict'
    case 422:
      return 'validation'
    case 429:
      return 'tooManyRequests'
    case 502:
      return 'badGateway'
    case 503:
      return 'maintenance'
    case 504:
      return 'gatewayTimeout'
    default:
      return 'internalError'
  }
}

export function applicationErrorKind(error: unknown): CommonErrorKind {
  if (typeof error === 'string') {
    const text = error.toLowerCase()
    if (text.includes('loading chunk') || text.includes('dynamically imported module')) {
      return 'chunkLoad'
    }
  }
  if (error instanceof Error) {
    const text = `${error.name} ${error.message}`.toLowerCase()
    if (text.includes('loading chunk') || text.includes('chunkload') || text.includes('dynamically imported module')) {
      return 'chunkLoad'
    }
  }
  return 'errorBoundary'
}

export function tooManyRequestsDescription(error: unknown): string | undefined {
  const seconds = retryAfterSeconds(error)
  if (seconds === null) return undefined
  return `Espera ${seconds} segundos antes de volver a intentar.`
}
