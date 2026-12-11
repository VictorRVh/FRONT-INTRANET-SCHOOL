import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { fetchList } from '@/features/shared/api'

export function useAulaNavigation(enabled: boolean) {
  const [params, setParams] = useSearchParams()
  const nivelesQuery = useQuery({
    queryKey: ['nivel', 'list'],
    queryFn: () =>
      fetchList<{ id: number; nombre: string }>('nivel', {
        perPage: 100,
        page: 1,
        sort: 'orden',
        direction: 'asc',
        fields: [],
      }),
    enabled,
  })

  const tabs = (nivelesQuery.data?.data ?? []).map((nivel) => ({
    id: nivel.nombre,
    label: nivel.nombre,
  }))
  const activeId = params.get('nivel') || tabs[0]?.id || ''

  return {
    tabs,
    niveles: nivelesQuery.data?.data ?? [],
    activeId,
    selectTab: (id: string) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set('nivel', id)
        next.delete('aula')
        return next
      })
    },
  }
}
