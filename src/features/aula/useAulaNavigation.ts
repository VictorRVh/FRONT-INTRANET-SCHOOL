import { useSearchParams } from 'react-router-dom'
import { useApiList } from '@/features/shared/api'

export function useAulaNavigation(enabled: boolean) {
  const [params, setParams] = useSearchParams()
  const nivelesQuery = useApiList<{ id: number; nombre: string }>(
    'nivel',
    { sort: 'orden' },
    { enabled },
  )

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
