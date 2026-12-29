import axios, { AxiosError } from 'axios'
import type { ErrorEnvelope } from './types'

export const TOKEN_KEY = 'cramer_token'
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'

let conflictHandler: (() => void) | null = null

export function setConflictHandler(handler: () => void): void {
  conflictHandler = handler
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
})

/**
 * Resuelve archivos subidos (`/storage/…`) contra el origen de la API.
 * Las URLs externas (https://…) se devuelven tal cual.
 */
export function assetUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (/^[a-z][a-z\d+\-.]*:/i.test(path)) return path
  const origin = new URL(API_BASE_URL).origin
  return `${origin}${path.startsWith('/') ? '' : '/'}${path}`
}

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ErrorEnvelope>) => {
    const status = error.response?.status
    const url = error.config?.url ?? ''

    if (status === 401 && !url.includes('/usuario/login')) {
      localStorage.removeItem(TOKEN_KEY)
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }

    if (status === 409) {
      conflictHandler?.()
    }

    return Promise.reject(error)
  },
)

export function apiErrorMessage(error: unknown, fallback = 'Error de conexión'): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return error.code === 'ECONNABORTED'
        ? 'La solicitud tardó demasiado.'
        : 'Error de conexión'
    }
    const status = error.response.status
    if (status >= 500) return 'No se pudo completar la operación.'
    return error.response.data?.message || fallback
  }
  return fallback
}

export function retryAfterSeconds(error: unknown): number | null {
  if (!axios.isAxiosError(error)) return null
  const header = error.response?.headers?.['retry-after']
  const seconds = Number(header)
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null
}

export function fieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError(error)) return {}
  const errors = error.response?.data?.errors
  if (!errors || typeof errors !== 'object') return {}

  const result: Record<string, string> = {}
  for (const [field, messages] of Object.entries(errors)) {
    if (Array.isArray(messages) && messages.length > 0) {
      result[field] = String(messages[0])
    }
  }
  return result
}

export function isValidationError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 422
}
