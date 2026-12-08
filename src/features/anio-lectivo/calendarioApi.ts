import { fetchList } from '@/features/shared/api'
import { http } from '@/lib/http'
import type { Envelope } from '@/lib/types'

export interface AnioLectivoResumen {
  id: number
  nombre: string
  fecha_inicio: string
  fecha_fin: string
  activo: boolean
}

export const calendarioApi = {
  anios: () =>
    fetchList<AnioLectivoResumen>('anio-lectivo', {
      perPage: 100,
      page: 1,
      sort: 'id',
      direction: 'desc',
      fields: [],
    }),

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
