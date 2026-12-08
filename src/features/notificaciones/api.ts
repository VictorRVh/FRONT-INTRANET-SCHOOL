import { http } from '@/lib/http'
import { fetchList } from '@/features/shared/api'
import type { ListQuery } from '@/features/shared/useList'
import type { Envelope, Paginated } from '@/lib/types'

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
