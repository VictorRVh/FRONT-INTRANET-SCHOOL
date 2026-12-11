import { PAGE_REGISTRY } from '@/app/pageRegistry'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { ForbiddenPage } from '@/pages/ForbiddenPage'
import type { Menu } from '@/lib/types'
import { useModuleNavigation } from './useModuleNavigation'

export function ModuloPage({ root }: { root: Menu }) {
  const { tabs, active } = useModuleNavigation(root)

  if (tabs.length === 0) return <ForbiddenPage />

  const Page = active.ruta ? PAGE_REGISTRY[active.ruta] : undefined

  return <div>{Page ? <Page /> : <PlaceholderPage title={active.nombre} />}</div>
}
