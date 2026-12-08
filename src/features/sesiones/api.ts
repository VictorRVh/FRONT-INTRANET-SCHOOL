import { http } from '@/lib/http'
import { fetchList } from '@/features/shared/api'
import type { ListQuery } from '@/features/shared/useList'
import type { Envelope, Paginated } from '@/lib/types'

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
