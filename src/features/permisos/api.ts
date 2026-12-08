import { fetchList } from '@/features/shared/api'
import type { ListQuery } from '@/features/shared/useList'
import type { Paginated } from '@/lib/types'

export interface PermisoCompleto {
  id: number
  nombre: string
  slug: string
  modulo: string
  descripcion: string | null
}

export const permisosApi = {
  list: (query: ListQuery): Promise<Paginated<PermisoCompleto>> => fetchList<PermisoCompleto>('permiso', query),
}
