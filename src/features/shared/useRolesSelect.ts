import { useQuery } from '@tanstack/react-query'
import { fetchAll } from './api'
import type { Rol } from '@/lib/types'

export function useRolesSelect() {
  return useQuery({
    queryKey: ['roles', 'select'],
    queryFn: () => fetchAll<Rol>('rol', { sort: 'nombre' }),
    staleTime: 60_000,
  })
}
