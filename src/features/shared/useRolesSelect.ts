import { useApiList } from '@/features/shared/api'
import type { Rol } from '@/lib/types'

export function useRolesSelect() {
  return useApiList<Rol>('rol', { sort: 'nombre' }, { staleTime: 60_000 })
}
