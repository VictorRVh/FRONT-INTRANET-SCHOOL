import { useQuery } from '@tanstack/react-query'
import { fetchList } from './api'
import type { Rol } from '@/lib/types'

export function useRolesSelect() {
  return useQuery({
    queryKey: ['roles', 'select'],
    queryFn: () =>
      fetchList<Rol>('rol', {
        perPage: 100,
        page: 1,
        sort: 'nombre',
        direction: 'asc',
        fields: [],
      }),
    staleTime: 60_000,
  })
}
